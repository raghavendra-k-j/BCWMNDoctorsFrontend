import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { MedicalHistoryCategory } from "@/domain/medical-history/models/med-history-category";
import { MedicalHistoryInputType } from "@/domain/medical-history/models/med-history-input-type";
import type { PatientMedHistoryUpsertItem } from "@/domain/medical-history/models/patient-med-history-upsert";
import type { TranscribeResult } from "@/features/transcribe";
import { showNoChangeTranscriptionWarning } from "@/features/transcribe/toast";
import { DataState } from "@/ui/utils/data-state";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { MedicalHistoryEditable, prepareEditableData } from "../medical-history-editable";
import type { MedicalHistoryDataProvider } from "../models";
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

export enum NoDataAnswer {
   YES = "Yes",
   NO = "No",
}


//#region Store
export class SharedMedicalHistoryStore {

    readonly category: MedicalHistoryCategory;
    readonly columnConfig: ColumnConfig;
    readOnly: boolean = false;
    private readonly _editableData: MedicalHistoryEditable[] = [];
    
    noDataAnswer: NoDataAnswer | null = null;
    showOnlySelected: boolean = false;
    private baselineSnapshot: string | null = null;

    initDataState: DataState<void> = DataState.init();
    private _dataProvider: MedicalHistoryDataProvider | null = null;

    constructor({
        category,
        readOnly = false,
    }: {
        category: MedicalHistoryCategory;
        readOnly?: boolean;
    }) {
        this.category = category;
        this.readOnly = readOnly;
        this.columnConfig = getColumnConfigForCategory(category);
        makeObservable<SharedMedicalHistoryStore, "_editableData" | "readOnly">(this, {
            initDataState: observable.ref,
            _editableData: observable.ref,
            noDataAnswer: observable.ref,
            showOnlySelected: observable.ref,
            readOnly: observable,
            editableData: computed,
            visibleEditableData: computed,
            searchableItems: computed,
            selectedCount: computed,
            requiresSelectionBeforeLeave: computed,
            hasUnsavedChanges: computed,
            setEditableData: action,
            setNoDataAnswer: action,
            setShowOnlySelected: action,
            addItem: action,
        });
    }

    setDataProvider(dataProvider: MedicalHistoryDataProvider) {
        this._dataProvider = dataProvider;
    }

    mount() {
        if(this.initDataState.isInit) {
            this.loadInitData();
        }
    }

    unmount() {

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

    /**
     * Items visible in the table:
     * 1. Default items (displayDefault=true) — always shown, sorted by displayOrder
     * 2. Non-default items that have patient data (patientMedicalHistoryId != null) — shown sorted by createdAt
     * 3. Non-default items manually added via the search bar during this session
     * 4. When showOnlySelected is true, only selected items are shown
     */
    get visibleEditableData() {
        let items = this._editableData.filter(item => item.displayDefault || item.isSelected || item.patientMedicalHistoryId != null || item.isManuallyAdded);

        // Filter to show only selected items when toggle is on
        if (this.showOnlySelected) {
            items = items.filter(item => item.isSelected);
        }

        return items;
    }

    /**
     * Items that can be searched and added via the footer search bar.
     * These are non-default items that are NOT already visible
     * (i.e., they have no patient data and haven't been manually added yet).
     */
    get searchableItems() {
        return this._editableData.filter(item => !item.displayDefault && item.patientMedicalHistoryId == null && !item.isManuallyAdded);
    }

    /**
     * Count of items that are currently selected.
     * Uses isSelected which properly handles all input types (FREE_TEXT, SINGLE_SELECT, MULTI_SELECT).
     */
    get selectedCount() {
        return this._editableData.filter(item => item.isSelected).length;
    }

    get showTable() {
        return this.noDataAnswer === NoDataAnswer.YES;
    }

    get requiresSelectionBeforeLeave() {
        return !this.readOnly
            && this.initDataState.isLoaded
            && this.hasUnsavedChanges
            && this.noDataAnswer === NoDataAnswer.YES
            && this.selectedCount === 0;
    }

    get hasUnsavedChanges(): boolean {
        if (this.readOnly || !this.initDataState.isLoaded || this.baselineSnapshot == null) {
            return false;
        }

        return this.getCurrentSnapshot() !== this.baselineSnapshot;
    }

    setNoDataAnswer(value: NoDataAnswer) {
        if (this.readOnly) return;
        this.noDataAnswer = value;
        if (value === NoDataAnswer.NO) {
            this._editableData.forEach(item => item.clearData());
            // Reset the filter when user clicks "No" to avoid confusion
            this.showOnlySelected = false;
        }
    }

    setShowOnlySelected(value: boolean) {
        this.showOnlySelected = value;
    }

    addItem(item: MedicalHistoryEditable) {
        if (this.readOnly) return;
        item.markAsManuallyAdded();
        // Trigger reactivity by replacing the array reference
        this._editableData.splice(0, this._editableData.length, ...this._editableData);
    }

    /**
     * Returns only items that have been changed (selected, deselected, or modified).
     * - Items with prior patient data (patientMedicalHistoryId != null) must ALWAYS be sent
     *   so the backend can track removals/updates.
     * - Newly selected items (isSelected = true) must be sent as new data.
     * - Unselected items with no prior data are skipped to avoid unnecessary storage.
     */
    getUpsertItems(): PatientMedHistoryUpsertItem[] {
        const items: PatientMedHistoryUpsertItem[] = [];
        for (const item of this._editableData) {
            // Skip items that have no prior patient data and are not currently selected.
            if (item.patientMedicalHistoryId == null && !item.isSelected) {
                continue;
            }
            items.push({
                patientMedHistoryId: item.patientMedicalHistoryId,
                medHistoryMasterId: item.medicalHistoryMasterId,
                textValue: item.inputType === MedicalHistoryInputType.FREE_TEXT ? item.textValue : null,
                selectedOptionIds: item.selectedOptionIds.length > 0 ? item.selectedOptionIds : null,
                since: item.since || null,
                notes: item.notes || null,
                isRisk: item.isRisk.isTrue ? true : null,
                planOfManagement: item.planOfManagement || null,
            });
        }
        return items;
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
                this.noDataAnswer = hasData ? NoDataAnswer.YES : NoDataAnswer.NO;
                this.captureBaseline();
                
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
        const result = handleTranscriptionResult(data, this._editableData, this.columnConfig);

        if (result.status === "no_change") {
            showNoChangeTranscriptionWarning();
        }
    }

    private captureBaseline() {
        this.baselineSnapshot = this.getCurrentSnapshot();
    }

    private getCurrentSnapshot(): string {
        return JSON.stringify({
            noDataAnswer: this.noDataAnswer,
            items: this._editableData.map(item => ({
                patientMedicalHistoryId: item.patientMedicalHistoryId,
                medicalHistoryMasterId: item.medicalHistoryMasterId,
                selectedOptionIds: [...item.selectedOptionIds],
                textValue: item.textValue,
                since: item.since,
                isRisk: item.isRisk.value,
                notes: item.notes,
                planOfManagement: item.planOfManagement,
                isManuallyAdded: item.isManuallyAdded,
            })),
        });
    }
}
//#endregion
