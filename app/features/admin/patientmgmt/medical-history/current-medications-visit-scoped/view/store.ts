import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { PrescriptionDetails } from "@/domain/prescriptions/models/prescription";
import type { PrescriptionSummary } from "@/domain/prescriptions/models/prescription-summary";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";

//#region Types
export type VisitMedicationsViewDialogDataProvider = {
    readonly loadVisitPrescriptions: (visitId: string) => Promise<PrescriptionDetails[]>;
};
//#endregion

//#region Context and Hooks
export const VisitMedicationsViewDialogStoreContext = createContext<VisitMedicationsViewDialogStore | null>(null);
export const useVisitMedicationsViewDialogStore = () => {
    const store = useContext(VisitMedicationsViewDialogStoreContext);
    if (!store) {
        throw new Error("useVisitMedicationsViewDialogStore must be used within a VisitMedicationsViewDialogStoreContext.Provider");
    }
    return store;
};
//#endregion

//#region Store
export class VisitMedicationsViewDialogStore {

    dataState: DataState<PrescriptionDetails[]> = DataState.init();
    private _dataProvider: VisitMedicationsViewDialogDataProvider | null = null;
    private _visit: PrescriptionSummary | null = null;

    constructor() {
        makeObservable<VisitMedicationsViewDialogStore>(this, {
            dataState: observable.ref,
        });
    }

    setDataProvider(dataProvider: VisitMedicationsViewDialogDataProvider) {
        this._dataProvider = dataProvider;
    }

    setVisit(visit: PrescriptionSummary | null) {
        this._visit = visit;
    }

    get visit() {
        return this._visit;
    }

    get listData() {
        return this.dataState.value;
    }

    mount() {
        if (this._visit && this.dataState.isInit) {
            this.loadData();
        }
    }

    unmount() {
        // Reset state on unmount
        runInAction(() => {
            this.dataState = DataState.init();
        });
    }

    async loadData() {
        if (this._dataProvider == null) {
            logger.debug("Data provider is not initialized");
            runInAction(() => {
                this.dataState = DataState.loading();
            });
            return;
        }

        if (this._visit == null) {
            logger.debug("Visit is not set");
            return;
        }

        try {
            runInAction(() => {
                this.dataState = DataState.loading();
            });
            const result = await this._dataProvider.loadVisitPrescriptions(String(this._visit.visitId));
            runInAction(() => {
                this.dataState = DataState.data(result);
            });
            logger.debug("Visit prescriptions loaded successfully", result);
        }
        catch (error) {
            logger.error("Failed to load visit prescriptions", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.dataState = DataState.error(appError);
            });
        }
    }
}
//#endregion
