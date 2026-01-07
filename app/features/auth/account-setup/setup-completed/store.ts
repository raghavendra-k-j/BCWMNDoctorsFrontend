import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { refreshAccountSetupStatus } from "@/domain/auth/services/account-setup-service";
import { me } from "@/domain/auth/services/auth-service";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { AccountSetupStore } from "../store";

//#region Constants
const REDIRECT_DELAY_SECONDS = 3;
//#endregion


//#region Context, Hooks
export const SetupCompletedContext = createContext<SetupCompletedStore | null>(null);
export const useSetupCompletedStore = () => {
    const store = useContext(SetupCompletedContext);
    if (!store) {
        throw new Error("SetupCompletedStore not found");
    }
    return store;
}
//#endregion


//#region Store Props
export interface SetupCompletedStoreProps {
    accountSetupStore: AccountSetupStore;
    t: TFunction;
}
//#endregion


//#region Store
export class SetupCompletedStore {
    accountSetupStore: AccountSetupStore;
    t: TFunction;

    initDataState: DataState<void> = DataState.init();

    // Countdown State
    redirectCountdown: number = REDIRECT_DELAY_SECONDS;

    // Private
    private _countdownIntervalId: ReturnType<typeof setInterval> | null = null;

    //#region Constructor
    constructor({ accountSetupStore, t }: SetupCompletedStoreProps) {
        this.accountSetupStore = accountSetupStore;
        this.t = t;
        makeObservable(this, {
            initDataState: observable.ref,
            redirectCountdown: observable,
        });
    }
    //#endregion

    //#region Lifecycle
    mount() {
        if (this.initDataState.isInit) {
            this.recomputeStatus();
        }
    }

    unmount() {
        this.stopCountdownTimer();
    }
    //#endregion


    //#region Countdown Timer
    private startCountdownTimer() {
        this.stopCountdownTimer();

        runInAction(() => {
            this.redirectCountdown = REDIRECT_DELAY_SECONDS;
        });

        this._countdownIntervalId = setInterval(() => {
            runInAction(() => {
                this.redirectCountdown -= 1;
            });
            if (this.redirectCountdown <= 0) {
                this.stopCountdownTimer();
                this.navigateToRedirectPath();
            }
        }, 1000);
    }

    private stopCountdownTimer() {
        if (this._countdownIntervalId) {
            clearInterval(this._countdownIntervalId);
            this._countdownIntervalId = null;
        }
    }
    //#endregion


    //#region Recompute Status
    /**
     * Recomputes the account setup status on the backend and updates the session.
     * This ensures that if a user somehow lands on the setup-completed page,
     * their status is properly updated to completed in the backend.
     * After successful refresh, it also fetches the updated user (me) and
     * updates the session store so the global state reflects the completed setup.
     */
    async recomputeStatus() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });

            // Recompute status on the backend
            const statusRes = await refreshAccountSetupStatus();
            statusRes.getOrThrow();

            // Fetch updated user to reflect the new account setup status globally
            const sessionStore = this.accountSetupStore.sessionStore;
            const meRes = await me({ userType: sessionStore.currentUser.userType });
            const currentUser = meRes.getOrThrow();

            runInAction(() => {
                // Update session with the refreshed user data
                sessionStore.updateSession({ currentUser });
                this.initDataState = DataState.data(undefined);
            });

            // Start the countdown timer after successful status update
            this.startCountdownTimer();
        }
        catch (error) {
            logger.error("Failed to recompute account setup status", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Navigation
    navigateToRedirectPath() {
        this.accountSetupStore.navigateToRedirectPath();
    }
    //#endregion
}
//#endregion
