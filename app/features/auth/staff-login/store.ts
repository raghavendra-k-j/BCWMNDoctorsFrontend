import { facilityConfig } from "@/core/config/facility-config";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import type { LoginReq } from "@/domain/auth/models/login-models";
import { login, saveAuthDetails } from "@/domain/auth/services/auth-service";
import { buildIdentifierValidator, buildLoginPasswordValidator } from "@/domain/validation/auth-validators";
import { UserType } from "@/domain/common/models/user-type";
import { getForgotPasswordPath, navigateToAdminHome } from "@/features/shared/utils/auth-nav-util";
import { authCommonsNamespace, commonNamespace } from "@/i18n/namespaces";
import { toast } from "@/ui/components/toast";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";
import { SessionStore } from "../../session/store";


//region Context & Hook
export const StaffLoginContext = createContext<StaffLoginStore | null>(null);
export const useStaffLoginStore = () => {
    const store = useContext(StaffLoginContext);
    if (!store) {
        throw new Error("useStaffLoginStore must be used within a StaffLoginContext.Provider");
    }
    return store;
};
//endregion

//region Types
export interface StaffLoginStoreProps {
    t: TFunction;
    navigate: NavigateFunction;
    sessionStore: SessionStore;
}
//endregion

//region Store
export class StaffLoginStore {
    t: TFunction;
    navigate: NavigateFunction;
    sessionStore: SessionStore;

    loginState: DataState<void> = DataState.init<void>();

    // Form Controller
    form = new FieldsController();

    // Fields
    identifierField!: FieldState<string>;
    passwordField!: FieldState<string>;
    rememberMe = false;


    constructor({ sessionStore, navigate, t }: StaffLoginStoreProps) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;
        this.t = t;
        makeObservable(this, {
            rememberMe: observable,
            loginState: observable.ref,
            setRememberMe: action,
        });
        this.initFields();
        this.form.captureInitialState();
    }

    //region Form Initialization and Actions
    private initFields() {
        this.identifierField = this.form.field<string>("identifier", "", {
            validator: buildIdentifierValidator(),
        });
        this.passwordField = this.form.field<string>("password", "", {
            validator: buildLoginPasswordValidator(),
        });
    }

    setRememberMe(rememberMe: boolean) {
        this.rememberMe = rememberMe;
    }
    //endregion



    // Password visibility is handled by `PasswordFormField` internally.

    goToForgotPassword() {
        this.navigate(getForgotPasswordPath());
    }

    validateForm(): boolean {
        return this.form.validateForm();
    }

    //region Login Action
    async login() {
        if (!this.validateForm()) {
            toast.error(this.t("form_validation_failed_message", { ns: commonNamespace }));
            return;
        }
        try {
            runInAction(() => {
                this.loginState = DataState.loading();
            });
            const req: LoginReq = {
                identifier: this.identifierField.value,
                password: this.passwordField.value,
                facilityId: String(facilityConfig.facilityId),
            };
            const result = (await login({ userType: UserType.STAFF, req })).getOrThrow();
            this.sessionStore.updateSession({
                currentUser: result.currentUser,
                authToken: result.authToken
            });
            runInAction(() => {
                this.loginState = DataState.data(undefined);
            });
            saveAuthDetails({
                authToken: result.authToken,
                currentUser: result.currentUser,
                rememberMe: this.rememberMe
            });
            navigateToAdminHome(this.navigate);
            toast.success(this.t("login_success_message", { ns: authCommonsNamespace }));
        }
        catch (error) {
            logger.error("Staff login failed", error);
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.loginState = DataState.error(appError);
            });
            toast.error(appError.message, {
                description: appError.description
            });
        }
    }
    //endregion
}
//endregion