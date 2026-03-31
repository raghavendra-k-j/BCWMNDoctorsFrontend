import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { ACCOUNT_SETUP_ERROR_ALREADY_COMPLETED, ACCOUNT_SETUP_ERROR_TOKEN_EXPIRED, type AccountSetupStateRes } from "@/domain/auth/models/account-setup-models";
import type { AccountSetupState } from "@/domain/auth/models/account-setup-state";
import { AccountSetupStep } from "@/domain/auth/models/account-setup-step";
import { getAccountSetupState, saveAuthDetails } from "@/domain/auth/services/auth-service";
import { UserType } from "@/domain/common/models/user-type";
import type { SessionStore } from "@/features/session/store";
import { getLoginPageRoute, getUserHomeRoute } from "@/features/shared/routes/shared-routes";
import { errorToast } from "@/ui/components/toast";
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


//#region Store
export class AccountSetupV2Store {

    navigate: NavigateFunction;
    t: TFunction;
    readonly accountSetupId: string;
    accountSetupStateLoadState: DataState<AccountSetupState> = DataState.init();
    _accountSetupState: AccountSetupState | null = null;
    sessionStore: SessionStore;

    // Error states
    isExpired: boolean = false;
    expiredUserType: UserType | null = null;

    constructor({ navigate, t, accountSetupId, sessionStore }: AccountSetupV2StoreProps) {
        this.navigate = navigate;
        this.t = t;
        this.accountSetupId = accountSetupId;
        this.sessionStore = sessionStore;

        makeObservable<this, "_accountSetupState">(this, {
            accountSetupStateLoadState: observable.ref,
            _accountSetupState: observable.ref,
            isExpired: observable,
            expiredUserType: observable.ref,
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
        runInAction(() => { this.accountSetupStateLoadState = DataState.loading(); });
        try {
            const result = (await getAccountSetupState(this.accountSetupId)).getOrThrow();
            this.updateState(result);
        }
        catch (error) {
            logger.error("Failed to fetch account setup state:", error);
            const appError = toAppError(error);

            if (appError.code === ACCOUNT_SETUP_ERROR_ALREADY_COMPLETED) {
                const userTypeVal = appError.data?.userType;
                if (userTypeVal) {
                    const userType = UserType.requireFromValue(userTypeVal);
                    this.navigate(getLoginPageRoute(userType), { replace: true });
                    return;
                }
            }

            if (appError.code === ACCOUNT_SETUP_ERROR_TOKEN_EXPIRED) {
                const userTypeVal = appError.data?.userType;
                runInAction(() => {
                    this.isExpired = true;
                    this.expiredUserType = userTypeVal ? UserType.requireFromValue(userTypeVal) : null;
                    this.accountSetupStateLoadState = DataState.error(appError);
                });
                return;
            }

            runInAction(() => { this.accountSetupStateLoadState = DataState.error(appError); });
            errorToast(appError.message, { description: appError.description });
        }
    }

    updateState(result: AccountSetupStateRes) {
        runInAction(() => {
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
                
                logger.debug("Account setup completed. Redirecting to login page.");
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
    //#endregion

}
//#endregion
