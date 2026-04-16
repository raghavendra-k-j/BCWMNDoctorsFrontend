import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { MedicalHistoryCategory } from "@/domain/medical-history/models/med-history-category";
import { MedicalHistoryInputType } from "@/domain/medical-history/models/med-history-input-type";
import type { PatientMedHistoryUpsertItem } from "@/domain/medical-history/models/patient-med-history-upsert";
import type { TranscribeResult } from "@/features/transcribe";
import { showNoChangeTranscriptionWarning } from "@/features/transcribe/toast";
import { DataState } from "@/ui/utils/data-state";
import { action, computed, makeObservable, observable, reaction, runInAction } from "mobx";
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
    showOnlyWarnings: boolean = false;
    private baselineSnapshot: string | null = null;
    private _disposers: (() => void)[] = [];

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
            showOnlyWarnings: observable.ref,
            readOnly: observable,
            editableData: computed,
            visibleEditableData: computed,
            searchableItems: computed,
            selectedCount: computed,
            requiresSelectionBeforeLeave: computed,
            hasUnsavedChanges: computed,
            unresolvedVoiceItems: computed,
            hasBlockingUnresolvedVoice: computed,
            setEditableData: action,
            setNoDataAnswer: action,
            setShowOnlySelected: action,
            setShowOnlyWarnings: action,
            addItem: action,
        });

        // Auto-reset showOnlyWarnings when all warnings are resolved
        this._disposers.push(
            reaction(
                () => this.unresolvedVoiceItems.length,
                (count) => {
                    if (count === 0 && this.showOnlyWarnings) {
                        this.showOnlyWarnings = false;
                    }
                }
            )
        );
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
        this._disposers.forEach(d => d());
        this._disposers = [];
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
     * Items visible in the table.
     *
     * An item is shown if ANY of the following is true:
     * 1. displayDefault          — always-shown default rows, sorted by displayOrder
     * 2. isSelected              — has a value selected (any input type), so it belongs in the view
     * 3. patientMedicalHistoryId — previously saved patient data exists for this item
     * 4. isManuallyAdded         — user explicitly added it via the footer search bar this session
     * 5. isVoiceFlaggedVisible   — voice transcription recognized this item but could NOT match the
     *                               spoken subtype to any known dropdown option. Without this flag,
     *                               such items would be invisible (unselected, no patient data, not
     *                               default, not manually added) and the doctor would never see the
     *                               unresolved warning. The flag is cleared once the doctor resolves
     *                               the conflict (picks an option, dismisses, or clears the item).
     *
     * When showOnlySelected is true, the result is further filtered to only selected items.
     */
    get visibleEditableData() {
        let items = this._editableData.filter(item =>
            item.displayDefault
            || item.isSelected
            || item.patientMedicalHistoryId != null
            || item.isManuallyAdded
            || item.isVoiceFlaggedVisible
        );

        // Filter to show only selected items when toggle is on
        if (this.showOnlySelected) {
            items = items.filter(item => item.isSelected);
        }

        // Filter to show only items with unresolved voice warnings
        if (this.showOnlyWarnings) {
            items = items.filter(item => item.hasUnresolvedVoiceOption);
        }

        return items;
    }

    /**
     * Items that can be searched and added via the footer search bar.
     *
     * An item is searchable only if ALL of the following are true:
     * - NOT displayDefault          — default items are always shown, not searched
     * - NO patient data             — items with existing data are already visible in the table
     * - NOT manually added          — already visible via the table, no need to re-add
     * - NOT voice-flagged visible   — already shown in the table because voice transcription
     *                                  flagged it. Including it here would create a duplicate:
     *                                  the same item would appear both in the table (with an
     *                                  unresolved warning) and as a searchable option.
     */
    get searchableItems() {
        return this._editableData.filter(item =>
            !item.displayDefault
            && item.patientMedicalHistoryId == null
            && !item.isManuallyAdded
            && !item.isVoiceFlaggedVisible
        );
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

    // Returns items that have an unresolved transcription option needing user action
    get unresolvedVoiceItems() {
        return this._editableData.filter(item => item.hasUnresolvedVoiceOption);
    }

    // Blocks save/submit while any transcription conflicts remain unresolved
    get hasBlockingUnresolvedVoice() {
        return this.unresolvedVoiceItems.length > 0;
    }

    setNoDataAnswer(value: NoDataAnswer) {
        if (this.readOnly) return;
        this.noDataAnswer = value;
        if (value === NoDataAnswer.NO) {
            this._editableData.forEach(item => item.clearData());
            // Reset the filter when user clicks "No" to avoid confusion
            this.showOnlySelected = false;
            this.showOnlyWarnings = false;
        }
    }

    setShowOnlySelected(value: boolean) {
        this.showOnlySelected = value;
    }

    setShowOnlyWarnings(value: boolean) {
        this.showOnlyWarnings = value;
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
