import { facilityConfig } from "@/core/config/facility-config";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { AuthPreflightReq, AuthPreflightRes, CheckAccountRes } from "@/domain/auth/models/login-models";
import { authPreflight, login, saveAuthDetails } from "@/domain/auth/services/auth-service";
import { UserType } from "@/domain/common/models/user-type";
import { buildIdentifierValidator, buildLoginPasswordValidator } from "@/domain/validation/auth-validators";
import { accountSetupV2Route, forgotPasswordRoute } from "@/features/shared/routes/auth-routes";
import { getUserHomeRoute } from "@/features/shared/routes/shared-routes";
import { authNamespace } from "@/i18n/namespaces";
import { errorToast, successToast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { computed, makeObservable, observable, runInAction } from "mobx";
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
    isLoggingIn: boolean = false;

    // Loading State
    authPreflightState: DataState<AuthPreflightRes> = DataState.init();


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
            authPreflightState: observable.ref,
            hasCheckedAccount: computed,
            accountExists: computed,
            setupCompleted: computed,
            isCheckingAccount: computed,
        });
        this.initFields();
        this.form.captureInitialState();
    }

    //#region Computed Properties based on UserType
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

    //#region Computed - Account Check
    get hasCheckedAccount(): boolean {
        return this.authPreflightState.isLoaded || this.authPreflightState.isError;
    }

    get accountExists(): boolean | null {
        if (this.authPreflightState.isLoaded) return true;
        if (this.authPreflightState.isError) return false;
        return null;
    }

    get setupCompleted(): boolean | null {
        if (this.authPreflightState.isLoaded) {
            return this.authPreflightState.value?.accountSetupCompleted ?? null;
        }
        return null;
    }
    
    get isCheckingAccount(): boolean {
        return this.authPreflightState.isLoading;
    }
    //#endregion

    //#region Lifecycle
    mount() {
        
    }

    unmount() {
        
    }
    //#endregion


    // #region Init Fields
    private initFields() {
        const validator = buildIdentifierValidator({ t: this.t });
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
        const params = new URLSearchParams({
            userType: this.userType.value,
            identifier: this.identifierField.value.trim(),
        });
        this.navigate(`${accountSetupV2Route}?${params.toString()}`);
    }
    // #endregion

    // #region Check Account
    async continueToCheckAccount() {
        const identifier = this.identifierField.value.trim();
        if (!identifier) {
            this.identifierField.validate();
            return;
        }
        // Validate identifier field first
        if (!this.identifierField.validate()) return;

        runInAction(() => { this.authPreflightState = DataState.loading(); });
        try {
            const req: AuthPreflightReq = {
                facilityId: facilityConfig.facilityId,
                userType: this.userType.value as any, // We pass the string or UserType based on the schema
                identifier: identifier,
            };
            const result = (await authPreflight(req)).getOrThrow();
            runInAction(() => {
                this.authPreflightState = DataState.data(result);
            });
        } catch (error) {
            logger.error(`${this.userType.value} check account failed`, error);
            const appError = toAppError(error);
            runInAction(() => {
                this.authPreflightState = DataState.error(appError);
            });
        }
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
            const result = (await login({
                identifier: this.identifierField.value.trim(),
                password: this.passwordField.value,
                facilityId: facilityConfig.facilityId,
                userType: this.userType.value,
            })).getOrThrow();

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