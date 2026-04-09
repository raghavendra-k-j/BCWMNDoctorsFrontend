import type { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import {
    ACCOUNT_SETUP_ERROR_ALREADY_COMPLETED,
    ACCOUNT_SETUP_ERROR_OUTDATED,
    ACCOUNT_SETUP_ERROR_PAGE_INACTIVE,
    ACCOUNT_SETUP_ERROR_TOKEN_EXPIRED,
    type AccountSetupStateRes
} from "@/domain/auth/models/account-setup-models";
import type { AccountSetupState } from "@/domain/auth/models/account-setup-state";
import { AccountSetupStep } from "@/domain/auth/models/account-setup-step";
import { getAccountSetupState, saveAuthDetails } from "@/domain/auth/services/auth-service";
import { UserType } from "@/domain/common/models/user-type";
import type { SessionStore } from "@/features/session/store";
import { getLoginPageRoute, getUserHomeRoute } from "@/features/shared/routes/shared-routes";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";


//#region Context, Hooks
export const AccountSetupV2Context = createContext<AccountSetupV2Store | null>(null);
export const useAccountSetupV2Store = () => {
    const store = useContext(AccountSetupV2Context);
    if (!store) {
        throw new Error("useAccountSetupV2Store must be used within an AccountSetupV2Context.Provider");
    }
    return store;
};
//#endregion


//#region Store Props
export interface AccountSetupV2StoreProps {
    navigate: NavigateFunction;
    t: TFunction;
    accountSetupId: string;
    sessionStore: SessionStore;
}
//#endregion

export type AccountSetupRecoveryAction = "login" | "reload";

export interface AccountSetupRecoveryState {
    appError: AppError;
    action: AccountSetupRecoveryAction;
    userType: UserType | null;
}


//#region Store
export class AccountSetupV2Store {

    navigate: NavigateFunction;
    t: TFunction;
    readonly accountSetupId: string;
    accountSetupStateLoadState: DataState<AccountSetupState> = DataState.init();
    _accountSetupState: AccountSetupState | null = null;
    sessionStore: SessionStore;
    recoveryState: AccountSetupRecoveryState | null = null;

    constructor({ navigate, t, accountSetupId, sessionStore }: AccountSetupV2StoreProps) {
        this.navigate = navigate;
        this.t = t;
        this.accountSetupId = accountSetupId;
        this.sessionStore = sessionStore;

        makeObservable<this, "_accountSetupState">(this, {
            accountSetupStateLoadState: observable.ref,
            _accountSetupState: observable.ref,
            recoveryState: observable.ref,
            currentStep: computed,
            userType: computed,
            isCompleted: computed,
        });
    }

    //#region Computed Properties
    get accountSetupState() {
        return this._accountSetupState!;
    }

    get currentStep(): AccountSetupStep | null {
        return this.accountSetupState.currentStep;
    }

    get userType(): UserType {
        return this.accountSetupState.userType;
    }

    get isCompleted(): boolean {
        return this.currentStep === AccountSetupStep.COMPLETED;
    }
    //#endregion


    //#region Lifecycle
    mount() {
        if (this.accountSetupStateLoadState.isInit) {
            this.fetchState();
        }
    }

    unmount() {

    }
    //#endregion


    //#region Fetch State
    async fetchState() {
        runInAction(() => {
            this.recoveryState = null;
            this.accountSetupStateLoadState = DataState.loading();
        });
        try {
            const result = (await getAccountSetupState(this.accountSetupId)).getOrThrow();
            this.updateState(result);
        }
        catch (error) {
            logger.error("Failed to fetch account setup state:", error);
            const appError = toAppError(error);
            if (this.applyRecoveryState(appError)) {
                return;
            }
            runInAction(() => { this.accountSetupStateLoadState = DataState.error(appError); });
        }
    }

    updateState(result: AccountSetupStateRes) {
        runInAction(() => {
            this.recoveryState = null;
            if (result.loginRes !== null) {
                if (result.accountSetupState) {
                    this._accountSetupState = result.accountSetupState;
                }
                this.sessionStore.updateSession(result.loginRes);
                saveAuthDetails({
                    authToken: result.loginRes.authToken,
                    userType: result.loginRes.currentUser.userType,
                    rememberMe: true,
                });
                
                logger.debug("Account setup completed. Redirecting to the user home page.");
                const userType = result.loginRes.currentUser.userType;
                const homeRoute = getUserHomeRoute(userType);
                this.navigate(homeRoute);
                return;
            }
            else {
                this._accountSetupState = result.accountSetupState;
                this.accountSetupStateLoadState = DataState.data(result.accountSetupState!);
            }
        });
    }

    async refreshState() {
        await this.fetchState();
    }

    /**
     * Centralizes page-level recovery for account-setup actions so child stores
     * can switch to guided recovery screens instead of showing generic toasts.
     */
    async handleAccountSetupError(appError: AppError): Promise<boolean> {
        if (appError.code === ACCOUNT_SETUP_ERROR_OUTDATED) {
            await this.fetchState();
            return true;
        }

        return this.applyRecoveryState(appError);
    }

    navigateToLogin() {
        const userType = this.recoveryState?.userType;
        if (userType) {
            this.navigate(getLoginPageRoute(userType), { replace: true });
            return;
        }
        this.navigate("/", { replace: true });
    }

    private applyRecoveryState(appError: AppError): boolean {
        const recoveryState = this.createRecoveryState(appError);
        if (!recoveryState) {
            return false;
        }

        runInAction(() => {
            this.recoveryState = recoveryState;
            this.accountSetupStateLoadState = DataState.error(appError);
        });
        return true;
    }

    private createRecoveryState(appError: AppError): AccountSetupRecoveryState | null {
        const userTypeVal = appError.data?.userType;
        const userType = userTypeVal
            ? UserType.requireFromValue(userTypeVal)
            : this._accountSetupState?.userType ?? null;

        switch (appError.code) {
            case ACCOUNT_SETUP_ERROR_ALREADY_COMPLETED:
            case ACCOUNT_SETUP_ERROR_TOKEN_EXPIRED:
            case ACCOUNT_SETUP_ERROR_PAGE_INACTIVE:
                return {
                    appError,
                    action: "login",
                    userType,
                };
            default:
                return null;
        }
    }
    //#endregion

}
//#endregion
