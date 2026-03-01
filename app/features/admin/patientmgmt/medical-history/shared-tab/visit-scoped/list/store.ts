import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { VisitCategoryMedHistorySummary } from "@/domain/medical-history/models/patient-med-history";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { MedicalHistoryDataProvider } from "../../../models";

//#region Context and Hooks
export const VisitScopedListStoreContext = createContext<VisitScopedListStore | null>(null);
export const useVisitScopedListStore = () => {
    const store = useContext(VisitScopedListStoreContext);
    if (!store) {
        throw new Error("useVisitScopedListStore must be used within a VisitScopedListStoreContext.Provider");
    }
    return store;
};
//#endregion

//#region Store
export class VisitScopedListStore {

    dataState: DataState<VisitCategoryMedHistorySummary[]> = DataState.init();
    private _dataProvider: MedicalHistoryDataProvider | null = null;

    // View dialog state
    selectedVisit: VisitCategoryMedHistorySummary | null = null;
    isViewDialogOpen: boolean = false;

    currentVisitId: string | null = null;

    constructor(currentVisitId: string | null = null) {
        this.currentVisitId = currentVisitId;
        makeObservable<VisitScopedListStore>(this, {
            dataState: observable.ref,
            selectedVisit: observable.ref,
            isViewDialogOpen: observable.ref,
        });
    }

    setDataProvider(dataProvider: MedicalHistoryDataProvider) {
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

    get visibleData() {
        if(this.currentVisitId == null) {
            return this.listData;
        }
        return this.listData.filter(v => v.visitHeaderId !== this.currentVisitId);
    }

    get dataProvider() {
        return this._dataProvider;
    }

    async loadData() {
        // If Data provider is not initialized, return init state
        if(this._dataProvider == null) {
            logger.debug("Data provider is not initialized");
            runInAction(() => {
                this.dataState = DataState.loading();
            });
            return;
        }

        // If loadVisitsMedHistorySummaryList is not implemented, return loading state
        if(!this._dataProvider.loadVisitCategoryMedHistorySummary) {
            logger.debug("Data Provider does not have loadVisitsMedHistorySummaryList method");
            runInAction(() => {
                this.dataState = DataState.loading();
            });
            return;
        }
        try {
            runInAction(() => {
                this.dataState = DataState.loading();
            });
            const result = (await this._dataProvider.loadVisitCategoryMedHistorySummary()).getOrThrow();
            runInAction(() => {
                const filteredResult = this.currentVisitId 
                    ? result.filter(v => v.visitHeaderId !== this.currentVisitId) 
                    : result;
                this.dataState = DataState.data(filteredResult);
            });
            logger.debug("Data Loaded Successfully", result);
        }
        catch (error) {
            logger.error("Failed to load visit med history summary list", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.dataState = DataState.error(appError);
            });
        }
    }

    openViewDialog(visit: VisitCategoryMedHistorySummary) {
        logger.debug("Opening view dialog for visit", visit);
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