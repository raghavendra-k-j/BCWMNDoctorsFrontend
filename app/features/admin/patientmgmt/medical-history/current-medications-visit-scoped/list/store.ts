import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { PrescriptionSummary } from "@/domain/prescriptions/models/prescription-summary";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { VisitScopedCurrentMedicationsDataProvider } from "../store";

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

//#region Store
export class VisitScopedCurrentMedicationsListStore {

    dataState: DataState<PrescriptionSummary[]> = DataState.init();
    private _dataProvider: VisitScopedCurrentMedicationsDataProvider | null = null;

    // View dialog state
    selectedVisit: PrescriptionSummary | null = null;
    isViewDialogOpen: boolean = false;

    constructor() {
        makeObservable<VisitScopedCurrentMedicationsListStore>(this, {
            dataState: observable.ref,
            selectedVisit: observable.ref,
            isViewDialogOpen: observable.ref,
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

    openViewDialog(visit: PrescriptionSummary) {
        runInAction(() => {
            this.selectedVisit = visit;
            this.isViewDialogOpen = true;
        });
    }

    closeViewDialog() {
        runInAction(() => {
            this.selectedVisit = null;
            this.isViewDialogOpen = false;
        });
    }
}
//#endregion