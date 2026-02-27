import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { MedicalHistoryInputType } from "@/domain/medical-history/models/med-history-input-type";
import type { MedHistoryMasterListItem } from "@/domain/medical-history/models/med-history-master";
import type { PatientMedHistoryRes, VisitCategoryMedHistorySummary } from "@/domain/medical-history/models/patient-med-history";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { VisitMedHistoryDetailsLoader } from "../../../models";

//#region Context and Hooks
export const VisitMedHistoryViewDialogStoreContext = createContext<VisitMedHistoryViewDialogStore | null>(null);
export const useVisitMedHistoryViewDialogStore = () => {
    const store = useContext(VisitMedHistoryViewDialogStoreContext);
    if (!store) {
        throw new Error("useVisitMedHistoryViewDialogStore must be used within a VisitMedHistoryViewDialogStoreContext.Provider");
    }
    return store;
};

export type ListTableData = {
    name: string;
    value: string;
    since: string | null;
    notes: string | null;
    isRisk: boolean;
    planOfManagement: string | null;
}
//#endregion

//#region Store
export class VisitMedHistoryViewDialogStore {

    dataState: DataState<ListTableData[]> = DataState.init();
    private _dataProvider: VisitMedHistoryDetailsLoader | null = null;
    private _visit: VisitCategoryMedHistorySummary | null = null;

    constructor() {
        makeObservable<VisitMedHistoryViewDialogStore>(this, {
            dataState: observable.ref,
        });
    }

    setDataProvider(dataProvider: VisitMedHistoryDetailsLoader) {
        this._dataProvider = dataProvider;
    }

    setVisit(visit: VisitCategoryMedHistorySummary | null) {
        this._visit = visit;
    }

    get visit() {
        return this._visit;
    }

    get listData(): ListTableData[] {
        return this.dataState.value ?? [];
    }

    mount() {
        if (this._visit && this.dataState.isInit) {
            this.loadData();
        }
    }

    unmount() {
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
            logger.debug("Loading with visitId", this._visit.visitId);
            // Load master data and patient data in parallel
            const [masterDataResult, patientDataResult] = await Promise.all([
                this._dataProvider.loadMasterData(),
                this._dataProvider.loadPatientData(this._visit.visitId),
            ]);
            const masterData = masterDataResult.getOrThrow();
            const patientData = patientDataResult.getOrThrow();

            // Merge master data with patient data
            const mergedItems = this.mergeMasterWithPatientData(masterData, patientData);

            runInAction(() => {
                this.dataState = DataState.data(mergedItems);
            });
            logger.debug("Visit medical history details loaded successfully", mergedItems);
        }
        catch (error) {
            logger.error("Failed to load visit medical history details", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.dataState = DataState.error(appError);
            });
        }
    }

    private mergeMasterWithPatientData(
        masterData: MedHistoryMasterListItem[],
        patientData: PatientMedHistoryRes
    ): ListTableData[] {
        const masterMap = new Map(masterData.map(item => [item.medHistoryMasterId, item]));
        const listData: ListTableData[] = [];

        for (const patientItem of patientData.items) {
            const master = masterMap.get(patientItem.medHistoryMasterId);
            if (master == null) {
                throw new Error(`Master data not found for medHistoryMasterId: ${patientItem.medHistoryMasterId}`);
            }
            let name = master.name;
            let value: string;
            if (master.inputType === MedicalHistoryInputType.FREE_TEXT) {
                value = patientItem.textValue ?? "";
            }
            else if (master.inputType === MedicalHistoryInputType.SINGLE_SELECT || master.inputType === MedicalHistoryInputType.MULTI_SELECT) {
                const masterOptions = master.options;
                const selectedOptionIds = patientItem.selectedOptionIds;
                value = masterOptions.filter(option => selectedOptionIds?.includes(option.medHistoryMasterOptionId)).map(option => option.name).join(", ");
                if (value === "") {
                    value = patientItem.textValue ?? "";
                }
            }
            else {
                throw new Error(`Unsupported input type: ${master.inputType}`);
            }
            listData.push({
                name: name,
                value: value,
                since: patientItem.since,
                notes: patientItem.notes,
                isRisk: patientItem.isRisk ?? false,
                planOfManagement: patientItem.planOfManagement,
            });
        }
        return listData;
    }
}
//#endregion
