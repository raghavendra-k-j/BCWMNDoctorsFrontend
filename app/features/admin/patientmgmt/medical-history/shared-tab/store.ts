import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { MedicalHistoryCategory } from "@/domain/medical-history/models/med-history-category";
import type { PatientMedicalHistorySaveReq } from "@/domain/medical-history/models/patient-medical-history";
import type { TranscribeResult } from "@/features/transcribe";
import { DataState } from "@/ui/utils/data-state";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { MedicalHistoryEditable, prepareEditableData } from "../medical-history-editable";
import type { MedicalHistoryDataProvider } from "../store";
import { getColumnConfigForCategory, type ColumnConfig } from "./column-config";
import { buildTranscriptionPrompt, handleTranscriptionResult } from "./transcription-utils";

//#region Context and Hooks
export const SharedMedicalHistoryContext = createContext<SharedMedicalHistoryStore | null>(null);
export function useSharedMedicalHistoryStore() {
    const context = useContext(SharedMedicalHistoryContext);
    if (!context) {
        throw new Error("useSharedMedicalHistoryStore must be used within a SharedMedicalHistoryContext.Provider");
    }
    return context;
}
//#endregion


//#region Store
export class SharedMedicalHistoryStore {

    readonly category: MedicalHistoryCategory;
    readonly columnConfig: ColumnConfig;
    private readonly _editableData: MedicalHistoryEditable[] = [];
    
    noDataAnswer: "Yes" | "No" | null = null;
    
    initDataState: DataState<void> = DataState.init();

    private _dataProvider: MedicalHistoryDataProvider | null = null;
    private _isMounted: boolean = false;

    constructor({
        category,
    }: {
        category: MedicalHistoryCategory;
    }) {
        this.category = category;
        this.columnConfig = getColumnConfigForCategory(category);
        makeObservable<SharedMedicalHistoryStore, "_editableData" | "_isMounted">(this, {
            initDataState: observable.ref,
            _editableData: observable.ref,
            _isMounted: observable,
            noDataAnswer: observable,
            editableData: computed,
            setEditableData: action,
            setNoDataAnswer: action,
            addItem: action,
            mount: action,
            unmount: action,
        });
    }

    setDataProvider(dataProvider: MedicalHistoryDataProvider) {
        this._dataProvider = dataProvider;
    }

    mount() {
        if (this._isMounted) {
            return;
        }
        this._isMounted = true;
        this.loadInitData();
    }

    unmount() {
        this._isMounted = false;
        // Optionally clear data to free memory
        // this.setEditableData([]);
        // this.initDataState = DataState.init();
    }

    get isMounted() {
        return this._isMounted;
    }

    get isDataProviderReady() {
        return this._dataProvider != null;
    }

    get dataProvider() {
        if (!this._dataProvider) {
            throw new Error("Data provider not set");
        }
        return this._dataProvider;
    }

    get editableData() {
        return this._editableData;
    }

    get visibleEditableData() {
        return this._editableData.filter(item => item.isSelected);
    }

    get showTable() {
        return this.noDataAnswer === "Yes";
    }

    setNoDataAnswer(value: "Yes" | "No") {
        this.noDataAnswer = value;
    }

    addItem(item: MedicalHistoryEditable) {
        this._editableData.push(item);
    }

    getData({ patientId, visitType, visitId }: { patientId: string, visitType: string, visitId: string }): PatientMedicalHistorySaveReq[] {
        const reqArray: PatientMedicalHistorySaveReq[] = [];
        // this._editableData.forEach((item) => {
        //     // Skip items that have no prior patient data and are not currently selected.
        //     // - Items with prior data (patientMedicalHistoryId != null) must always be sent
        //     //   so the backend can track removals/updates.
        //     // - Newly selected items (isSelected = true) must be sent as new data.
        //     // - Unselected items with no prior data are skipped to avoid unnecessary storage.
        //     if (item.patientMedicalHistoryId == null && !item.isSelected) {
        //         return;
        //     }
        //     reqArray.push({
        //         medicalHistoryDataId: item.patientMedicalHistoryId,
        //         patientId: patientId,
        //         visitType: visitType,
        //         visitId: visitId,
        //         medicalHistoryMasterId: item.medicalHistoryMasterId,
        //         category: this.category.internalValue,
        //         name: item.name,
        //         meddSelectedOption: item.selectedOptionIds.join(","),
        //         meddSince: item.since,
        //         meddIsRisk: item.isRisk.isTrue,
        //         meddNotes: item.notes,
        //         meddPlanOfManagement: item.planOfManagement
        //     });
        // });
        return reqArray;
    }

    setEditableData(value: MedicalHistoryEditable[]) {
        this._editableData.splice(0, this._editableData.length, ...value);
    }

    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            const masterDataResult = (await this.dataProvider.loadMasterData()).getOrThrow();
            const patientDataResult = (await this.dataProvider.loadPatientData()).getOrThrow();
            runInAction(() => {
                const editableData = prepareEditableData(masterDataResult, patientDataResult.items, this.category);
                this.setEditableData(editableData);
                
                // Initialize noDataAnswer based on data presence
                // If any item is selected (meaning it has data), default to "Yes", otherwise "No"
                const hasData = editableData.some(item => item.isSelected);
                this.noDataAnswer = hasData ? "Yes" : "No";
                
                this.initDataState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("Failed to load master data for past history", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }


    getTranscriptionPrompt() {
        return buildTranscriptionPrompt(this._editableData, this.columnConfig);
    }

    handleTranscriptionResult(data: TranscribeResult) {
        handleTranscriptionResult(data, this._editableData, this.columnConfig);
    }
}
//#endregion