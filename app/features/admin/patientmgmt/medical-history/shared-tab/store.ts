import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { MedicalHistoryCategory } from "@/domain/medical-history/models/medical-history-master";
import type { PatientMedicalHistorySaveReq } from "@/domain/medical-history/models/patient-medical-history";
import type { TranscribeResult } from "@/features/transcribe";
import { DataState } from "@/ui/utils/data-state";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { MedicalHistoryDataProvider } from "../data-provider";
import { findNoDataItem, MedicalHistoryEditable, prepareEditableData } from "../medical-history-editable";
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
    private _noDataItem: MedicalHistoryEditable | null = null;
    private _noDataAnswer: "Yes" | "No" | null = null;

    initDataState: DataState<void> = DataState.init();
    private _dataProvider: MedicalHistoryDataProvider | null = null;

    constructor({
        category,
    }: {
        category: MedicalHistoryCategory;
    }) {
        this.category = category;
        this.columnConfig = getColumnConfigForCategory(category);
        makeObservable<SharedMedicalHistoryStore, "_editableData" | "_noDataItem" | "_noDataAnswer">(this, {
            initDataState: observable.ref,
            _editableData: observable.ref,
            _noDataItem: observable.ref,
            _noDataAnswer: observable.ref,
            editableData: computed,
            visibleEditableData: computed,
            searchableItems: computed,
            showTable: computed,
            setEditableData: action,
            setNoDataAnswer: action,
            addItem: action,
        });
    }

    setDataProvider(dataProvider: MedicalHistoryDataProvider) {
        this._dataProvider = dataProvider;
        this.loadInitData();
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

    /** Items that are visible in the table (displayDefault=true, has patient data, or manually added). Excludes noDataItem. */
    get visibleEditableData(): MedicalHistoryEditable[] {
        const items = this._editableData.filter((item) => item.isVisible && !item.isNoDataItem);
        const defaultItems = items.filter((item) => !item.manuallyAdded);
        const manuallyAddedItems = items.filter((item) => item.manuallyAdded);
        return [...defaultItems, ...manuallyAddedItems];
    }

    /** Hidden items available for searching and adding via the footer search bar. */
    get searchableItems(): MedicalHistoryEditable[] {
        return this._editableData.filter((item) => !item.isVisible && !item.isNoDataItem);
    }

    get optNoDataItem(): MedicalHistoryEditable | null {
        return this._noDataItem;
    }

    get noDataItem(): MedicalHistoryEditable {
        if (!this._noDataItem) {
            throw new Error("No data item not set");
        }
        return this._noDataItem;
    }

    get noDataAnswer(): "Yes" | "No" | null {
        return this._noDataAnswer;
    }

    get showTable(): boolean {
        return this._noDataAnswer === "Yes";
    }

    setNoDataAnswer(answer: "Yes" | "No") {
        this._noDataAnswer = answer;
        if (this._noDataItem) {
            this._noDataItem.setSelectedOptions([answer]);
        }

        // When "No" is selected, clear all other item data
        if (answer === "No") {
            this._editableData.forEach((item) => {
                if (!item.isNoDataItem) {
                    item.setSelectedOptions([]);
                    item.setSince("");
                    item.setNotes("");
                    item.setPlanOfManagement("");
                    if (item.isRisk.isTrue) {
                        item.toggleRisk(); // Reset to false
                    }
                }
            });
        }
    }

    /** Makes a hidden item visible in the table (used by the footer search bar). */
    addItem(item: MedicalHistoryEditable) {
        item.setVisible(true);
        item.setManuallyAdded(true);
    }


    getData({ patientId, visitType, visitId }: { patientId: string, visitType: string, visitId: string }): PatientMedicalHistorySaveReq[] {
        const reqArray: PatientMedicalHistorySaveReq[] = [];
        this._editableData.forEach((item) => {
            // Skip items that have no prior patient data and are not currently selected.
            // - Items with prior data (patientMedicalHistoryId != null) must always be sent
            //   so the backend can track removals/updates.
            // - Newly selected items (isSelected = true) must be sent as new data.
            // - Unselected items with no prior data are skipped to avoid unnecessary storage.
            if (item.patientMedicalHistoryId == null && !item.isSelected) {
                return;
            }
            reqArray.push({
                medicalHistoryDataId: item.patientMedicalHistoryId,
                patientId: patientId,
                visitType: visitType,
                visitId: visitId,
                medicalHistoryMasterId: item.medicalHistoryMasterId,
                category: this.category.internalValue,
                name: item.name,
                meddSelectedOption: item.selectedOptions.join(","),
                meddSince: item.since,
                meddIsRisk: item.isRisk.isTrue,
                meddNotes: item.notes,
                meddPlanOfManagement: item.planOfManagement
            });
        });
        return reqArray;
    }

    setEditableData(value: MedicalHistoryEditable[]) {
        this._editableData.splice(0, this._editableData.length);
        this._editableData.push(...value);
    }

    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            const masterDataResult = (await this.dataProvider.loadMasterData()).getOrThrow();
            const patientDataResult = (await this.dataProvider.loadPatientData()).getOrThrow();
            runInAction(() => {
                const editableData = prepareEditableData(masterDataResult, patientDataResult, this.category);
                const nonEditableItem = findNoDataItem(editableData);
                this.setEditableData(editableData);
                this._noDataItem = nonEditableItem;
                // Initialize noDataAnswer from prior patient data
                if (nonEditableItem && nonEditableItem.selectedOptions.length > 0) {
                    const selected = nonEditableItem.selectedOptions[0];
                    this._noDataAnswer = selected === "Yes" || selected === "No" ? selected : null;
                }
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