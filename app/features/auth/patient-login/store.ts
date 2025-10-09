import { AppError } from "@/core/error/app-error";
import { LoginReq } from "@/domain/auth/models/login-models";
import { getSavedCredentials, login } from "@/domain/auth/services/auth-service";
import { getPatientHomePath, getForgotPasswordPath } from "@/ui/utils/auth-nav-util";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable } from "mobx";
import type { NavigateFunction } from "react-router";
import { SessionStore } from "../../session/store";

export class PatientLoginStore {
    email = "";
    password = "";
    rememberMe = false;
    loginState: DataState<void> = DataState.init<void>();
    googleLoginState: DataState<void> = DataState.init<void>();
    showPassword = false;
    sessionStore: SessionStore;
    navigate: NavigateFunction;

    constructor(sessionStore: SessionStore, navigate: NavigateFunction) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;
        const savedCredentials = getSavedCredentials();
        if (savedCredentials) {
            this.email = savedCredentials.identifier;
            this.password = savedCredentials.password;
            this.rememberMe = true;
        }
        makeObservable(this, {
            email: observable,
            password: observable,
            rememberMe: observable,
            loginState: observable.ref,
            googleLoginState: observable.ref,
            showPassword: observable,
            setEmail: action,
            setPassword: action,
            setRememberMe: action,
            toggleShowPassword: action,
            goToForgotPassword: action,
            loginWithGoogle: action,
        });
    }

    setEmail(email: string) {
        this.email = email;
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
            const req = new LoginReq({ identifier: this.email, password: this.password, rememberMe: this.rememberMe });
            const result = await login(req);
            if (result.isData()) {
                const loginRes = result.getData();
                this.sessionStore.updateSession({
                    currentUser: loginRes.currentUser,
                    authToken: loginRes.accessToken
                });
                console.log("Login successful:", {
                    email: this.email,
                    password: this.password,
                    rememberMe: this.rememberMe
                });
                this.loginState = DataState.data(void 0);
                this.navigate(getPatientHomePath());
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

    async loginWithGoogle() {
        this.googleLoginState = DataState.loading<void>();
        try {
            // TODO: Implement Google OAuth login
            console.log("Google login initiated");
            // For now, simulate a successful login
            // In a real implementation, this would redirect to Google OAuth
            // and handle the callback
            this.googleLoginState = DataState.data(void 0);
            // Note: Actual Google login implementation would be more complex
        } catch (error) {
            console.error("Google login failed:", error);
            this.googleLoginState = DataState.error(AppError.fromAny(error));
        }
    }
}