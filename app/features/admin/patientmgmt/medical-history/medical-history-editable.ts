import { Bool3 } from "@/core/utils/bool3";
import { medHistoryNamespace } from "@/i18n/namespaces";
import type { MedicalHistoryCategory } from "@/domain/medical-history/models/med-history-category";
import { MedicalHistoryInputType } from "@/domain/medical-history/models/med-history-input-type";
import type { MedHistoryMasterListItem, MedHistoryMasterOptionItem } from "@/domain/medical-history/models/med-history-master";
import type { MedicalHistoryUpsertPolicy } from "@/domain/medical-history/models/med-history-upsert-policy";
import type { PatientMedHistoryItem } from "@/domain/medical-history/models/patient-med-history";
import { getMedicalHistoryUpsertPolicy } from "@/domain/medical-history/services/patient-med-history-service";
import { NoOptionPosition } from "@/domain/medical-history/models/no-option-position";
import { computed, makeObservable, observable, runInAction } from "mobx";
import i18n from "@/i18n/i18n";

export class MedicalHistoryEditable {
    readonly patientMedicalHistoryId: string | null;
    readonly medicalHistoryMasterId: string;
    readonly name: string;
    readonly inputType: MedicalHistoryInputType;
    readonly masterOptions: MedHistoryMasterOptionItem[];
    readonly noOptionLabel: string | null;
    readonly noOptionPosition: NoOptionPosition | null;
    readonly displayDefault: boolean;
    readonly displayOrder: number;
    readonly createdAt: Date | null;
    readonly policy: MedicalHistoryUpsertPolicy;

    selectedOptionIds: string[];
    textValue: string;
    since: string;
    isRisk: Bool3;
    notes: string;
    planOfManagement: string;
    /** True when the user added this item manually via the footer search bar */
    isManuallyAdded: boolean;
    /** Non-null when voice transcription recognized this item but couldn't match a subtype option; blocks save until resolved */
    unresolvedVoiceOption: string | null;
    /** True when voice transcription flagged this item — makes it visible in the main list even if not default/selected */
    isVoiceFlaggedVisible: boolean;

    constructor({
        patientMedicalHistoryId,
        medicalHistoryMasterId,
        name,
        inputType,
        masterOptions,
        noOptionLabel,
        noOptionPosition,
        displayDefault,
        displayOrder,
        createdAt,
        selectedOptions,
        textValue,
        since,
        isRisk,
        notes,
        planOfManagement
    }: {
        patientMedicalHistoryId: string | null;
        medicalHistoryMasterId: string;
        name: string;
        inputType: MedicalHistoryInputType;
        masterOptions: MedHistoryMasterOptionItem[];
        noOptionLabel: string | null;
        noOptionPosition: NoOptionPosition | null;
        displayDefault: boolean;
        displayOrder: number;
        createdAt: Date | null;
        selectedOptions: string[];
        textValue: string;
        since: string;
        isRisk: boolean;
        notes: string;
        planOfManagement: string;
    }) {
        this.patientMedicalHistoryId = patientMedicalHistoryId;
        this.medicalHistoryMasterId = medicalHistoryMasterId;
        this.name = name;
        this.inputType = inputType;
        this.masterOptions = masterOptions;
        this.noOptionLabel = noOptionLabel;
        this.noOptionPosition = noOptionPosition;
        this.displayDefault = displayDefault;
        this.displayOrder = displayOrder;
        this.createdAt = createdAt;
        this.policy = getMedicalHistoryUpsertPolicy();
        this.selectedOptionIds = selectedOptions;
        this.textValue = textValue;
        this.since = since;
        this.isRisk = Bool3.fromBoolean(isRisk);
        this.notes = notes;
        this.planOfManagement = planOfManagement;
        this.isManuallyAdded = false;
        this.unresolvedVoiceOption = null;
        this.isVoiceFlaggedVisible = false;
        makeObservable(this, {
            selectedOptionIds: observable.shallow,
            textValue: observable.ref,
            since: observable.ref,
            isRisk: observable.ref,
            notes: observable.ref,
            planOfManagement: observable.ref,
            isManuallyAdded: observable.ref,
            unresolvedVoiceOption: observable.ref,
            isVoiceFlaggedVisible: observable.ref,
            isSelected: computed,
            visibleOptions: computed,
            hasUnresolvedVoiceOption: computed,
            unresolvedVoiceIssue: computed,
            unresolvedVoiceMessage: computed,
        });
    }

    get isSelected() {
        if (this.inputType === MedicalHistoryInputType.FREE_TEXT) {
            return this.textValue.trim() !== "";
        }
        if (this.inputType === MedicalHistoryInputType.MULTI_SELECT || this.inputType === MedicalHistoryInputType.SINGLE_SELECT) {
            return this.selectedOptionIds.length > 0;
        }
        throw new Error(`Invalid input type: ${this.inputType}`);
    }

    /**
     * Options visible in the select dropdown:
     * - All ACTIVE options are always shown
     * - INACTIVE options are only shown if the patient already has them selected
     *   (so the user can see what was previously chosen, but can't pick new inactive options)
     */
    get visibleOptions(): MedHistoryMasterOptionItem[] {
        if (!this.masterOptions) return [];
        const selectedSet = new Set(this.selectedOptionIds);
        return this.masterOptions.filter(opt =>
            opt.isActive || selectedSet.has(opt.medHistoryMasterOptionId)
        );
    }

    /** Whether this item has an unresolved voice option that requires user action */
    get hasUnresolvedVoiceOption() {
        return this.unresolvedVoiceOption !== null;
    }

    /**
     * Short issue text for compact list rendering in the tab-switch warning dialog.
     * The detailed wording remains in unresolvedVoiceMessage for the inline select warning.
     */
    get unresolvedVoiceIssue() {
        if (this.unresolvedVoiceOption === null) {
            return null;
        }

        if (this.unresolvedVoiceOption === "") {
            return i18n.t("voiceIssue.noOption", { ns: medHistoryNamespace });
        }

        return i18n.t("voiceIssue.unrecognizedOption", {
            ns: medHistoryNamespace,
            option: this.unresolvedVoiceOption,
        });
    }

    /**
     * Human-readable warning message for the unresolved voice option.
     * - null: no warning
     * - Empty string option: voice mentioned the item name but no option was provided
     * - Non-empty string: voice mentioned a specific option that doesn't match any available option
     */
    get unresolvedVoiceMessage() {
        if (this.unresolvedVoiceOption === null) {
            return null;
        }

        if (this.unresolvedVoiceOption === "") {
            return i18n.t("voiceWarning.noOption", { ns: medHistoryNamespace, name: this.name });
        }

        return i18n.t("voiceWarning.unrecognizedOption", { ns: medHistoryNamespace, name: this.name, option: this.unresolvedVoiceOption });
    }

    toggleRisk() {
        runInAction(() => {
            this.isRisk = this.isRisk.toggle();
        });
    }

    markAsManuallyAdded() {
        runInAction(() => {
            this.isManuallyAdded = true;
        });
    }

    /** Flags this item as visible because voice transcription identified it as relevant */
    markAsVoiceFlaggedVisible() {
        runInAction(() => {
            this.isVoiceFlaggedVisible = true;
        });
    }

    /**
     * Sets or clears the unresolved voice option.
     * When set, also marks the item as voice-flagged-visible.
     * When cleared and item is not selected and has no prior data, hides it from the list.
     */
    setUnresolvedVoiceOption(value: string | null) {
        runInAction(() => {
            this.unresolvedVoiceOption = value;
            if (value !== null) {
                this.isVoiceFlaggedVisible = true;
            } else if (!this.isSelected && this.patientMedicalHistoryId == null) {
                this.isVoiceFlaggedVisible = false;
            }
        });
    }

    /**
     * Dismisses the unresolved voice warning, clearing the option and resetting
     * dependent fields (since, notes, planOfManagement, risk) if the item is not selected.
     * Hides the item from the list if it has no prior patient data.
     */
    dismissUnresolvedVoiceOption() {
        runInAction(() => {
            this.unresolvedVoiceOption = null;
            if (!this.isSelected) {
                this.since = "";
                this.notes = "";
                this.planOfManagement = "";
                this.isRisk = Bool3.fromBoolean(false);
            }
            if (!this.isSelected && this.patientMedicalHistoryId == null) {
                this.isVoiceFlaggedVisible = false;
            }
        });
    }

    static fromMasterAndPatient(master: MedHistoryMasterListItem, patient: PatientMedHistoryItem | null, category: MedicalHistoryCategory) {
        let selectedOptionIds: string[] = [];
        let since: string = "";
        let isRisk: boolean = false;
        let notes: string = "";
        let planOfManagement: string = "";
        if (patient) {
            selectedOptionIds = patient.selectedOptionIds ?? [];
            since = patient.since ?? "";
            isRisk = patient.isRisk ?? false;
            notes = patient.notes ?? "";
            planOfManagement = patient.planOfManagement ?? "";
        }

        return new MedicalHistoryEditable({
            patientMedicalHistoryId: patient?.patientMedHistoryId ?? null,
            medicalHistoryMasterId: master.medHistoryMasterId,
            name: master.name,
            inputType: master.inputType,
            masterOptions: master.options ?? [],
            noOptionLabel: master.noOptionLabel,
            noOptionPosition: master.noOptionPosition,
            displayDefault: master.displayDefault,
            displayOrder: master.displayOrder,
            createdAt: patient?.createdAt ?? null,
            selectedOptions: selectedOptionIds,
            since: since,
            isRisk: isRisk,
            notes: notes,
            planOfManagement: planOfManagement,
            textValue: patient?.textValue ?? '',
        });
    }


    setSince(value: string): void {
        runInAction(() => {
            this.since = value.slice(0, this.policy.sinceMaxLength);
        });
    }

    setNotes(value: string): void {
        runInAction(() => {
            this.notes = value.slice(0, this.policy.notesMaxLength);
        });
    }

    setPlanOfManagement(value: string): void {
        runInAction(() => {
            this.planOfManagement = value.slice(0, this.policy.planOfManagementMaxLength);
        });
    }

    clearData(): void {
        runInAction(() => {
            this.textValue = "";
            this.selectedOptionIds = [];
            this.since = "";
            this.notes = "";
            this.planOfManagement = "";
            this.isRisk = Bool3.fromBoolean(false);
            this.unresolvedVoiceOption = null;
            if (this.patientMedicalHistoryId == null) {
                this.isVoiceFlaggedVisible = false;
            }
        });
    }

    setValue(value: string | string[]): void {
        runInAction(() => {
            if (this.inputType === MedicalHistoryInputType.FREE_TEXT) {
                this.setTextValue(value as string);
            }
            else if (this.inputType === MedicalHistoryInputType.SINGLE_SELECT) {
                // onChange fires with a plain string for single-select; wrap it in an array
                this.setSelectedOptions(typeof value === "string" ? (value ? [value] : []) : value);
            }
            else if (this.inputType === MedicalHistoryInputType.MULTI_SELECT) {
                this.setSelectedOptions(Array.isArray(value) ? value : []);
            }
            else {
                throw new Error(`Invalid input type: ${this.inputType}`);
            }

            this.unresolvedVoiceOption = null;
            if (this.patientMedicalHistoryId == null) {
                this.isVoiceFlaggedVisible = false;
            }

            // Clear dependent fields if the item is no longer selected
            if (!this.isSelected) {
                this.since = "";
                this.notes = "";
                this.planOfManagement = "";
                this.isRisk = Bool3.fromBoolean(false);
            }
        });
    }

    private setTextValue(value: string): void {
        runInAction(() => {
            this.textValue = value.slice(0, this.policy.textValueMaxLength);
        });
    }

    private setSelectedOptions(value: string[]): void {
        runInAction(() => {
            this.selectedOptionIds = value;
        });
    }
}

export function prepareEditableData(masterDataArray: MedHistoryMasterListItem[], patientDataArray: PatientMedHistoryItem[], category: MedicalHistoryCategory): MedicalHistoryEditable[] {
    // Initialize the array to store the prepared items
    const editableDataArray: MedicalHistoryEditable[] = [];

    // Create a map of patient data with medHistoryMasterId as key for quick lookup
    const patientMedHistoryIdMap = new Map<string, PatientMedHistoryItem>();
    for (const patientItem of patientDataArray) {
        patientMedHistoryIdMap.set(patientItem.medHistoryMasterId, patientItem);
    }

    // Loop through master data and create editable items
    for (const masterItem of masterDataArray) {
        // Find the patient item using medHistoryMasterId
        const patientItem = patientMedHistoryIdMap.get(masterItem.medHistoryMasterId) ?? null;

        // If master item is not active, skip it
        if (!masterItem.isActive) {
            continue;
        }

        // Create editable data from master and patient item
        const editableData = MedicalHistoryEditable.fromMasterAndPatient(masterItem, patientItem, category);

        // Add editable data to the array
        editableDataArray.push(editableData);
    }

    // Apply Sorting
    editableDataArray.sort((a, b) => {
        // Default items always stay at the very top
        if (a.displayDefault && !b.displayDefault) return -1;
        if (!a.displayDefault && b.displayDefault) return 1;
        
        // If both are default items, sort them by displayOrder
        if (a.displayDefault && b.displayDefault) {
            return a.displayOrder - b.displayOrder;
        }

        // Identify if items have existing patient data
        const aHasPatientData = a.patientMedicalHistoryId !== null;
        const bHasPatientData = b.patientMedicalHistoryId !== null;

        // Items with patient data float above items without patient data
        if (aHasPatientData && !bHasPatientData) return -1;
        if (!aHasPatientData && bHasPatientData) return 1;

        // If both are non-default but have patient data, sort by createdAt date
        if (aHasPatientData && bHasPatientData) {
            // Fallback to 0 if date is missing so the math doesn't break
            const timeA = a.createdAt?.getTime() ?? 0; 
            const timeB = b.createdAt?.getTime() ?? 0;
            
            if (timeA !== timeB) {
                // Oldest first
                return timeA - timeB;
            }
            
            // If they were created at the exact same millisecond, fallback to displayOrder
            return a.displayOrder - b.displayOrder;
        }

        // If neither have patient data (empty master items), sort by displayOrder
        return a.displayOrder - b.displayOrder;
    });

    return editableDataArray;
}