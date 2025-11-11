import { createContext, useContext } from "react";
import { facilityConfig } from "@/core/config/facility-config";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { LoginReq } from "@/domain/auth/models/login-models";
import { login, saveAuthDetails } from "@/domain/auth/services/auth-service";
import { getForgotPasswordPath, navigateToAdminHome } from "@/features/shared/utils/auth-nav-util";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";
import { SessionStore } from "../../session/store";

export class StaffLoginStore {
    identifier = "";
    password = "";
    rememberMe = false;
    loginState: DataState<void> = DataState.init<void>();
    showPassword = false;
    sessionStore: SessionStore;
    navigate: NavigateFunction;

    constructor({ sessionStore, navigate }: { sessionStore: SessionStore; navigate: NavigateFunction; }) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;
        makeObservable(this, {
            identifier: observable,
            password: observable,
            rememberMe: observable,
            loginState: observable.ref,
            showPassword: observable,
            setEmail: action,
            setPassword: action,
            setRememberMe: action,
            toggleShowPassword: action,
            goToForgotPassword: action,
        });
    }

    setEmail(email: string) {
        this.identifier = email;
    }

    setPassword(password: string) {
        this.password = password;
    }

    setRememberMe(rememberMe: boolean) {
        this.rememberMe = rememberMe;
    }

    toggleShowPassword() {
        this.showPassword = !this.showPassword;
    }

    goToForgotPassword() {
        this.navigate(getForgotPasswordPath());
    }

    async login() {
        try {
            runInAction(() => {
                this.loginState = DataState.loading();
            });
            const req = new LoginReq({
                identifier: this.identifier,
                password: this.password,
                facilityId: facilityConfig.facilityId,
                branchId: facilityConfig.branchId
            });
            const result = (await login(req)).getOrThrow();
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
            toast.success("Login successful");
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
}

export const StaffLoginContext = createContext<StaffLoginStore | null>(null);

export const useStaffLoginStore = () => {
    const store = useContext(StaffLoginContext);
    if (!store) {
        throw new Error("useStaffLoginStore must be used within a StaffLoginContext.Provider");
    }
    return store;
};