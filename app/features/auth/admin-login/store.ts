import { AppError } from "@/core/error/app-error";
import { LoginReq } from "@/domain/auth/models/login-models";
import { login, saveAuthToken } from "@/domain/auth/services/auth-service";
import { toast } from "@/ui/components/toast";
import { getForgotPasswordPath, navigateToAdminHome } from "@/features/shared/utils/auth-nav-util";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";
import { SessionStore } from "../../session/store";
import { logger } from "@/core/utils/logger";

export class AdminLoginStore {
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
            const req = new LoginReq({ identifier: this.identifier, password: this.password });
            const result = (await login(req)).getOrThrow();
            this.sessionStore.updateSession({
                currentUser: result.currentUser,
                authToken: result.authToken
            });
            runInAction(() => {
                this.loginState = DataState.data(undefined);
            });
            saveAuthToken({
                authToken: result.authToken,
                currentUser: result.currentUser,
                rememberMe: this.rememberMe
            });
            navigateToAdminHome(this.navigate);
            toast.success("Login successful");
        }
        catch (error) {
            logger.error("Admin login failed", error);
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