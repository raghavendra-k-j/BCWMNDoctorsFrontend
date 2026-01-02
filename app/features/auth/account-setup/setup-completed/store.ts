import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { refreshAccountSetupStatus } from "@/domain/auth/services/account-setup-service";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { AccountSetupStore } from "../store";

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


export interface SetupCompletedStoreProps {
    accountSetupStore: AccountSetupStore;
}

export class SetupCompletedStore {
    accountSetupStore: AccountSetupStore;

    initDataState: DataState<void> = DataState.init();

    constructor({ accountSetupStore }: SetupCompletedStoreProps) {
        this.accountSetupStore = accountSetupStore;
        makeObservable(this, {
            initDataState: observable.ref,
        });
    }

    //#region Lifecycle
    mount() {
        if (this.initDataState.isInit) {
            this.recomputeStatus();
        }
    }

    unmount() {
        // Cleanup if needed
    }
    //#endregion

    //#region Recompute Status
    /**
     * Recomputes the account setup status on the backend.
     * This ensures that if a user somehow lands on the setup-completed page,
     * their status is properly updated to completed in the backend.
     */
    async recomputeStatus() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });

            // Recompute status on the backend
            const statusRes = await refreshAccountSetupStatus();
            const status = statusRes.getOrThrow();

            runInAction(() => {
                // Update the parent store's status
                this.accountSetupStore.updateAccountSetupStatus(status);
                this.initDataState = DataState.data(undefined);
            });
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
}
