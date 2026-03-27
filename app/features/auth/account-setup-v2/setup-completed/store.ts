import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { AccountSetupV2Store } from "../store";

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
    accountSetupV2Store: AccountSetupV2Store;
    t: TFunction;
}
//#endregion


//#region Store
export class SetupCompletedStore {
    accountSetupV2Store: AccountSetupV2Store;
    t: TFunction;

    // Countdown State
    redirectCountdown: number = REDIRECT_DELAY_SECONDS;

    // Private
    private _countdownIntervalId: ReturnType<typeof setInterval> | null = null;

    //#region Constructor
    constructor({ accountSetupV2Store, t }: SetupCompletedStoreProps) {
        this.accountSetupV2Store = accountSetupV2Store;
        this.t = t;
        makeObservable(this, {
            redirectCountdown: observable,
        });
    }
    //#endregion

    //#region Lifecycle
    mount() {
        this.startCountdownTimer();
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


    //#region Navigation
    navigateToRedirectPath() {
        this.accountSetupV2Store.onAccountSetupCompleted();
    }
    //#endregion
}
//#endregion
