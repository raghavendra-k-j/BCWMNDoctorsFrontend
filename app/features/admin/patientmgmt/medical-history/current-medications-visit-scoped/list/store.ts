import type { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { VisitCurrentMedicationsSummary } from "@/domain/prescriptions/models/prescription";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";

//#region Context and Hooks
export const VisitScopedCurrentMedicationsListStoreContext = createContext<VisitScopedCurrentMedicationsListStore | null>(null);
export const useVisitScopedCurrentMedicationsListStore = () => {
    const store = useContext(VisitScopedCurrentMedicationsListStoreContext);
    if (!store) {
        throw new Error("useVisitScopedCurrentMedicationsListStore must be used within a VisitScopedCurrentMedicationsListStoreContext.Provider");
    }
    return store;
};
//#endregion

//#region Types
export interface VisitScopedCurrentMedicationsDataProvider {
    readonly loadVisitCurrentMedicationsSummary: () => Promise<{ getOrThrow: () => VisitCurrentMedicationsSummary[] }>;
}
//#endregion

//#region Store
export class VisitScopedCurrentMedicationsListStore {

    dataState: DataState<VisitCurrentMedicationsSummary[]> = DataState.init();
    private _dataProvider: VisitScopedCurrentMedicationsDataProvider | null = null;

    constructor() {
        makeObservable<VisitScopedCurrentMedicationsListStore>(this, {
            dataState: observable.ref,
        });
    }

    setDataProvider(dataProvider: VisitScopedCurrentMedicationsDataProvider) {
        this._dataProvider = dataProvider;
    }

    mount() {
        if (this.dataState.isInit) {
            this.loadData();
        }
    }

    unmount() {

    }

    get listData() {
        return this.dataState.value;
    }

    async loadData() {
        // If data provider is not initialized, return init state
        if (this._dataProvider == null) {
            logger.debug("Data provider is not initialized");
            runInAction(() => {
                this.dataState = DataState.loading();
            });
            return;
        }

        try {
            runInAction(() => {
                this.dataState = DataState.loading();
            });
            const result = (await this._dataProvider.loadVisitCurrentMedicationsSummary()).getOrThrow();
            runInAction(() => {
                this.dataState = DataState.data(result);
            });
            logger.debug("Visit current medications summary loaded successfully", result);
        }
        catch (error) {
            logger.error("Failed to load visit current medications summary", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.dataState = DataState.error(appError);
            });
        }
    }
}
//#endregion
