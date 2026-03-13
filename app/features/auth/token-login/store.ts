import { facilityConfig } from "@/core/config/facility-config";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import {
    loginWithToken,
    saveAuthDetails,
} from "@/domain/auth/services/auth-service";
import type { LoginRes } from "@/domain/common/models/login-res";
import { UserType } from "@/domain/common/models/user-type";
import { adminLoginRoute, patientLoginRoute } from "@/features/shared/routes/auth-routes";
import { getUserHomeRoute } from "@/features/shared/routes/shared-routes";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";
import type { SessionStore } from "../../session/store";

export enum TokenLoginState {
    IDLE = "idle",
    VALIDATING = "validating",
    SUCCESS = "success",
    ERROR = "error",
    CONFLICT = "conflict",
}

//#region Context, Hooks
export const TokenLoginContext = createContext<TokenLoginStore | null>(null);
export const useTokenLoginStore = () => {
    const store = useContext(TokenLoginContext);
    if (!store) {
        throw new Error("useTokenLoginStore must be used within a TokenLoginContext.Provider");
    }
    return store;
};
//#endregion

//#region Store Props
export interface TokenLoginStoreProps {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
    token: string;
    redirectPath?: string;
}
//#endregion

//#region Store
export class TokenLoginStore {
    sessionStore: SessionStore;
    navigate: NavigateFunction;

    // UI State
    state: TokenLoginState = TokenLoginState.IDLE;
    redirectPath: string;
    error: string = "";
    errorDescription: string = "";

    // Token Data
    token: string;
    facilityId: number;

    // Remember Me - always true for token login
    readonly rememberMe: boolean = true;

    // Detected User Type (from response)
    detectedUserType: UserType | null = null;

    //#region Constructor
    constructor({
        sessionStore,
        navigate,
        token,
        redirectPath,
    }: TokenLoginStoreProps) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;
        this.token = token;
        this.redirectPath = redirectPath ?? getUserHomeRoute(UserType.STAFF) ?? "/";
        this.facilityId = parseInt(facilityConfig.facilityId, 10);

        makeObservable(this, {
            state: observable,
            redirectPath: observable,
            error: observable,
            errorDescription: observable,
            detectedUserType: observable,
        });
    }
    //#endregion

    //#region Lifecycle
    mount() {
        if (this.state === TokenLoginState.IDLE) {
            this.validateToken();
        }
    }

    //#endregion

    //#region Actions
    setRedirectPath(path: string) {
        runInAction(() => {
            this.redirectPath = path;
        });
    }
    //#endregion

    //#region Token Validation
    async validateToken(): Promise<void> {
        try {
            runInAction(() => {
                this.state = TokenLoginState.VALIDATING;
                this.error = "";
                this.errorDescription = "";
            });
            const { loginRes, userType } = await this.attemptLogin();

            // Detect user type from response
            runInAction(() => {
                this.detectedUserType = userType;
            });

            // Check for session conflict
            if (this.sessionStore.isLoggedIn) {
                const currentUser = this.sessionStore.currentUser;
                const currentUserType = currentUser.userType;

                if (currentUserType.value !== userType.value) {
                    // Session conflict - show confirmation dialog
                    runInAction(() => {
                        this.state = TokenLoginState.CONFLICT;
                    });
                    return;
                }
            }

            // No conflict, proceed with login
            await this.completeLogin(loginRes, userType);
        } catch (error) {
            logger.error("Token login failed", error);
            const appError = toAppError(error);

            runInAction(() => {
                this.state = TokenLoginState.ERROR;
                this.error = appError.message ?? "Authentication failed";
                this.errorDescription =
                    appError.description ??
                    "An unexpected error occurred during token validation.";
            });
        }
    }

    private async attemptLogin(): Promise<{
        loginRes: LoginRes;
        userType: UserType;
    }> {
        // Try staff token login first
        let result = await loginWithToken({
            userType: UserType.STAFF,
            req: {
                token: this.token,
                facilityId: this.facilityId,
            },
        });

        if (result.isError()) {
            // If staff login fails, try patient login
            const patientResult = await loginWithToken({
                userType: UserType.PATIENT,
                req: {
                    token: this.token,
                    facilityId: this.facilityId,
                },
            });

            if (patientResult.isError()) {
                throw patientResult.error;
            }

            result = patientResult;
        }

        const loginRes = result.getOrThrow();
        const userType = loginRes.currentUser.userType;

        return { loginRes, userType };
    }

    //#region Complete Login
    private async completeLogin(
        loginRes: LoginRes,
        userType: UserType,
    ): Promise<void> {
        // Update session
        this.sessionStore.updateSession({
            currentUser: loginRes.currentUser,
            authToken: loginRes.authToken,
        });

        // Save auth details
        await saveAuthDetails({
            authToken: loginRes.authToken,
            userType: userType,
            rememberMe: this.rememberMe,
        });

        runInAction(() => {
            this.state = TokenLoginState.SUCCESS;
        });

        // Navigate to home page
        this.navigate(getUserHomeRoute(userType), { replace: true });
    }
    //#endregion

    //#region Conflict Handling
    async handleConflictConfirm(): Promise<void> {
        // Logout current user
        this.sessionStore.logout();

        // Re-validate token
        await this.validateToken();
    }

    goToRegularLogin() {
        const loginRoute = this.detectedUserType?.isPatient
            ? patientLoginRoute
            : adminLoginRoute;
        this.navigate(loginRoute);
    }
    //#endregion
}
//#endregion
