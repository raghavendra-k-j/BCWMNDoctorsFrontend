import { AppError } from "@/core/error/app-error";
import { LoginReq } from "@/domain/auth/models/login-models";
import { getSavedCredentials, login } from "@/domain/auth/services/auth-service";
import { getAdminHomePath, getForgotPasswordPath } from "@/ui/utils/auth-nav-util";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable } from "mobx";
import type { NavigateFunction } from "react-router";
import { SessionStore } from "../../session/store";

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
        const savedCredentials = getSavedCredentials();
        if (savedCredentials) {
            this.identifier = savedCredentials.identifier;
            this.password = savedCredentials.password;
            this.rememberMe = true;
        }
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
        this.loginState = DataState.loading<void>();
        try {
            const req = new LoginReq({ identifier: this.identifier, password: this.password, rememberMe: this.rememberMe });
            const result = await login(req);
            if (result.isData()) {
                const loginRes = result.getData();
                this.sessionStore.updateSession({
                    currentUser: loginRes.currentUser,
                    authToken: loginRes.accessToken
                });
                console.log("Login successful:", {
                    email: this.identifier,
                    password: this.password,
                    rememberMe: this.rememberMe
                });
                this.loginState = DataState.data(void 0);
                this.navigate(getAdminHomePath());
            } else {
                const error = result.getError();
                console.error("Login failed:", error);
                this.loginState = DataState.error(error);
            }
        } catch (error) {
            console.error("Login failed:", error);
            this.loginState = DataState.error(AppError.fromAny(error));
        }
    }
}