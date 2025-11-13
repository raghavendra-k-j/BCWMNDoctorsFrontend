import { AppError } from "@/core/error/app-error";
import { LoginReq } from "@/domain/auth/models/login-models";
import { login, saveAuthDetails } from "@/domain/auth/services/auth-service";
import { toast } from "@/ui/components/toast";
import { getForgotPasswordPath, navigateToPatientHome } from "@/features/shared/utils/auth-nav-util";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";
import { SessionStore } from "../../session/store";
import { facilityConfig } from "@/core/config/facility-config";



export class PatientLoginStore {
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
            setIdentifier: action,
            setPassword: action,
            setRememberMe: action,
            toggleShowPassword: action,
            goToForgotPassword: action,
        });
    }

    setIdentifier(identifier: string) {
        this.identifier = identifier;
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
            navigateToPatientHome(this.navigate);
            toast.success("Login successful");
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.loginState = DataState.error(AppError.fromAny(error));
            });
            toast.error(appError.message, {
                description: appError.description
            });
        }
    }
}