import { facilityConfig } from "@/core/config/facility-config";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { LoginReq } from "@/domain/auth/models/login-models";
import { login, saveAuthDetails } from "@/domain/auth/services/auth-service";
import { TWO_FA_ENABLED } from "@/domain/auth/config/two-fa-config";
import { initiate2fa } from "@/domain/auth/services/two-fa-service";
import { UserType } from "@/domain/common/models/user-type";
import { buildLoginPasswordValidator, buildPatientIdentifierValidator } from "@/domain/validation/auth-validators";
import { forgotPasswordRoute, twoFaRoute } from "@/features/shared/routes/auth-routes";
import { patientHomePageRoute } from "@/features/shared/routes/patient-routes";
import { authNamespace } from "@/i18n/namespaces";
import { errorToast, successToast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";
import type { SessionStore } from "../../session/store";

//#region Context, Hooks
export const PatientLoginContext = createContext<PatientLoginStore | null>(null);

export const usePatientLoginStore = () => {
    const store = useContext(PatientLoginContext);
    if (!store) {
        throw new Error("usePatientLoginStore must be used within a PatientLoginContext.Provider");
    }
    return store;
};
//#endregion


//#region Store Props
export interface PatientLoginStoreProps {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
    t: TFunction;
}
//#endregion


//#region Store
export class PatientLoginStore {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
    t: TFunction;

    form = new FieldsController();

    // Form Fields
    identifierField!: FieldState<string>;
    passwordField!: FieldState<string>;

    // UI State
    rememberMe: boolean = false;
    redirectPath: string = patientHomePageRoute;

    // Loading State
    isLoggingIn: boolean = false;

    // #region Constructor
    constructor({ sessionStore, navigate, t }: PatientLoginStoreProps) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;
        this.t = t;
        makeObservable(this, {
            rememberMe: observable,
            redirectPath: observable,
            isLoggingIn: observable,
        });
        this.initFields();
        this.form.captureInitialState();
    }
    // #endregion

    // #region Lifecycle
    mount() {
        // No side effects to setup currently
    }

    unmount() {
        // No cleanup needed
    }
    // #endregion


    // #region Init Fields
    private initFields() {
        this.identifierField = this.form.field<string>("identifier", "", {
            validator: buildPatientIdentifierValidator({ t: this.t }),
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
        this.navigate(`${forgotPasswordRoute}?userType=PATIENT`);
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

            const result = (await login({ userType: UserType.PATIENT, req })).getOrThrow();

            if (TWO_FA_ENABLED) {
                // Initiate 2FA — defer session setup until OTP is verified
                const twoFaRes = await initiate2fa({
                    recipient: req.identifier,
                    userType: "PATIENT",
                    channelType: "sms",
                });
                if (twoFaRes.isError()) {
                    errorToast(twoFaRes.error.message, { description: twoFaRes.error.description });
                    return;
                }
                this.navigate(twoFaRoute, {
                    state: {
                        currentUser: result.currentUser,
                        authToken: result.authToken,
                        userType: UserType.PATIENT,
                        rememberMe: this.rememberMe,
                        redirectPath: this.redirectPath,
                        otpSessionId: twoFaRes.data!.otpSessionId,
                        recipient: req.identifier,
                    },
                });
                return;
            }

            // 2FA disabled — complete session setup immediately
            this.sessionStore.updateSession({
                currentUser: result.currentUser,
                authToken: result.authToken
            });
            saveAuthDetails({
                authToken: result.authToken,
                userType: UserType.PATIENT,
                rememberMe: this.rememberMe
            });
            successToast(this.t("commonLogin.success", { ns: authNamespace }));
        }
        catch (error) {
            logger.error("Patient login failed", error);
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
