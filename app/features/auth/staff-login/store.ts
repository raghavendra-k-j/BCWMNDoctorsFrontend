import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { facilityConfig } from "@/core/config/facility-config";
import type { LoginReq } from "@/domain/auth/models/login-models";
import { login, saveAuthDetails } from "@/domain/auth/services/auth-service";
import { UserType } from "@/domain/common/models/user-type";
import { buildIdentifierValidator, buildLoginPasswordValidator } from "@/domain/validation/auth-validators";
import { adminHomeRoute } from "@/features/shared/routes/admin-routes";
import { forgotPasswordRoute } from "@/features/shared/routes/auth-routes";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { toast } from "@/ui/components/toast";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";
import { SessionStore } from "../../session/store";
import type { AppError } from "@/core/error/app-error";

export const StaffLoginContext = createContext<StaffLoginStore | null>(null);
export const useStaffLoginStore = () => {
    const store = useContext(StaffLoginContext);
    if (!store) {
        throw new Error("useStaffLoginStore must be used within a StaffLoginContext.Provider");
    }
    return store;
};

export interface StaffLoginStoreProps {
    t: TFunction;
    navigate: NavigateFunction;
    sessionStore: SessionStore;
}

export class StaffLoginStore {
    t: TFunction;
    navigate: NavigateFunction;
    sessionStore: SessionStore;

    loginState: DataState<void> = DataState.init<void>();
    
    // Error dialog state
    errorDialogOpen = false;
    currentError: AppError | null = null;

    form = new FieldsController();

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
            errorDialogOpen: observable,
            currentError: observable.ref,
            setRememberMe: action,
            showError: action,
            dismissError: action,
        });

        this.initFields();
        this.form.captureInitialState();
    }

    private initFields() {
        this.identifierField = this.form.field<string>("identifier", "", {
            validator: buildIdentifierValidator(),
        });
        this.passwordField = this.form.field<string>("password", "", {
            validator: buildLoginPasswordValidator(),
        });
    }

    mount() {
        // No side effects to setup currently
    }

    unmount() {
        // No cleanup needed
    }

    setRememberMe(rememberMe: boolean) {
        this.rememberMe = rememberMe;
    }

    goToForgotPassword() {
        this.navigate(forgotPasswordRoute);
    }

    validateForm(): boolean {
        return this.form.validateForm();
    }

    showError(error: AppError) {
        this.currentError = error;
        this.errorDialogOpen = true;
    }

    dismissError() {
        this.errorDialogOpen = false;
        this.currentError = null;
    }

    async login() {
        if (!this.validateForm()) {
            toast.error(this.t("validation.failed", { ns: baseNamespace }));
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
                userType: UserType.STAFF,
                rememberMe: this.rememberMe
            });
            this.navigate(adminHomeRoute, { replace: true });
            toast.success(this.t("commonLogin.success", { ns: authNamespace }));
        }
        catch (error) {
            logger.error("Staff login failed", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.loginState = DataState.error(appError);
                this.showError(appError);
            });
        }
    }
}