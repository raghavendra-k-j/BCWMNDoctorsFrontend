import { facilityConfig } from "@/core/config/facility-config";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { LoginReq } from "@/domain/auth/models/login-models";
import { login, saveAuthDetails, checkAccount } from "@/domain/auth/services/auth-service";
import { UserType } from "@/domain/common/models/user-type";
import { buildLoginPasswordValidator, buildPatientIdentifierValidator, buildStaffIdentifierValidator } from "@/domain/validation/auth-validators";
import { forgotPasswordRoute, accountSetupRoute } from "@/features/shared/routes/auth-routes";
import { getUserHomeRoute } from "@/features/shared/routes/shared-routes";
import { authNamespace } from "@/i18n/namespaces";
import { errorToast, successToast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction, reaction } from "mobx";
import type { IReactionDisposer } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";
import type { SessionStore } from "../../session/store";

//#region Context, Hooks
export const LoginContext = createContext<LoginStore | null>(null);
export const useLoginStore = () => {
    const store = useContext(LoginContext);
    if (!store) {
        throw new Error("useLoginStore must be used within a LoginContext.Provider");
    }
    return store;
};
//#endregion


//#region Store Props
export interface LoginStoreProps {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
    t: TFunction;
    userType: UserType;
}
//#endregion


//#region Store
export class LoginStore {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
    t: TFunction;
    readonly userType: UserType;

    form = new FieldsController();

    // Form Fields
    identifierField!: FieldState<string>;
    passwordField!: FieldState<string>;

    // UI State
    rememberMe: boolean = false;
    redirectPath: string;

    // Check Account State
    accountExists: boolean | null = null;
    setupCompleted: boolean | null = null;
    isCheckingAccount: boolean = false;
    hasCheckedAccount: boolean = false;
    private disposeReaction: IReactionDisposer | null = null;

    // Loading State
    isLoggingIn: boolean = false;

    // #region Constructor
    constructor({ sessionStore, navigate, t, userType }: LoginStoreProps) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;
        this.t = t;
        this.userType = userType;
        this.redirectPath = this.defaultRedirectPath;
        makeObservable(this, {
            rememberMe: observable,
            redirectPath: observable,
            isLoggingIn: observable,
            accountExists: observable,
            setupCompleted: observable,
            isCheckingAccount: observable,
            hasCheckedAccount: observable,
        });
        this.initFields();
        this.form.captureInitialState();
    }
    // #endregion

    // #region Computed Properties based on UserType
    get identifierLabel(): string {
        const key = this.userType.isPatient ? "commonLogin.patientIdentifier.label" : "commonLogin.staffIdentifier.label";
        return this.t(key, { ns: authNamespace });
    }

    get identifierPlaceholder(): string {
        const key = this.userType.isPatient ? "commonLogin.patientIdentifier.placeholder" : "commonLogin.staffIdentifier.placeholder";
        return this.t(key, { ns: authNamespace });
    }

    get defaultRedirectPath(): string {
        return getUserHomeRoute(this.userType);
    }

    get showSignUpLink(): boolean {
        return this.userType.isPatient;
    }

    get title(): string {
        const key = this.userType.isPatient ? "patientLogin.title" : "staffLogin.title";
        return this.t(key, { ns: authNamespace });
    }

    get description(): string {
        const key = this.userType.isPatient ? "patientLogin.description" : "staffLogin.description";
        return this.t(key, { ns: authNamespace });
    }
    // #endregion

    // #region Lifecycle
    mount() {
        this.disposeReaction = reaction(
            () => this.identifierField.value,
            () => {
                // If they edit the identifier, reset to stage 1 (Continue step)
                if (this.hasCheckedAccount) {
                    runInAction(() => {
                        this.hasCheckedAccount = false;
                        this.accountExists = null;
                        this.setupCompleted = null;
                    });
                }
            }
        );
    }

    unmount() {
        if (this.disposeReaction) this.disposeReaction();
    }
    // #endregion


    // #region Init Fields
    private initFields() {
        const validator = this.userType.isPatient
            ? buildPatientIdentifierValidator({ t: this.t })
            : buildStaffIdentifierValidator({ t: this.t });

        this.identifierField = this.form.field<string>("identifier", "", {
            validator,
        });
        this.passwordField = this.form.field<string>("password", "", {
            validator: buildLoginPasswordValidator({ t: this.t }),
        });
    }
    // #endregion


    // #region Actions
    setRememberMe(value: boolean) {
        runInAction(() => {
            this.rememberMe = value;
        });
    }

    setRedirectPath(path: string) {
        runInAction(() => {
            this.redirectPath = path;
        });
    }

    goToForgotPassword() {
        this.navigate(forgotPasswordRoute);
    }
    
    goToAccountSetup() {
        this.navigate(accountSetupRoute);
    }
    // #endregion

    // #region Check Account
    async performCheckAccount(identifier: string) {
        if (!identifier) return;
        runInAction(() => { this.isCheckingAccount = true; });

        try {
            const req = {
                identifier,
                facilityId: facilityConfig.facilityId,
                userType: this.userType.value,
            };
            const result = (await checkAccount({ userType: this.userType, req })).getOrThrow();
            runInAction(() => {
                this.accountExists = result.accountExists;
                this.setupCompleted = result.accountSetupCompleted;
                this.hasCheckedAccount = true;
            });
        } catch (error) {
            logger.error(`${this.userType.value} check account failed`, error);
            runInAction(() => {
                this.accountExists = true;
                this.setupCompleted = true; // allow attempt login on error
                this.hasCheckedAccount = true;
            });
        } finally {
            runInAction(() => {
                this.isCheckingAccount = false;
            });
        }
    }

    continueToCheckAccount() {
        if (this.hasCheckedAccount) return;
        this.identifierField.touch();
        if (!this.identifierField.validate()) return;

        this.performCheckAccount(this.identifierField.value.trim());
    }
    // #endregion


    // #region Login
    async login(): Promise<void> {
        if (!this.form.validateForm()) {
            return;
        }
        try {
            runInAction(() => {
                this.isLoggingIn = true;
            });
            const req: LoginReq = {
                identifier: this.identifierField.value.trim(),
                password: this.passwordField.value,
                facilityId: facilityConfig.facilityId,
            };
            const result = (await login({ userType: this.userType, req })).getOrThrow();

            // Update session
            this.sessionStore.updateSession({
                currentUser: result.currentUser,
                authToken: result.authToken
            });
            // Save auth details
            saveAuthDetails({
                authToken: result.authToken,
                userType: this.userType,
                rememberMe: this.rememberMe
            });
            successToast(this.t("commonLogin.success", { ns: authNamespace }));
        }
        catch (error) {
            logger.error(`${this.userType.value} login failed`, error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        }
        finally {
            runInAction(() => {
                this.isLoggingIn = false;
            });
        }
    }
    // #endregion
}
//#endregion