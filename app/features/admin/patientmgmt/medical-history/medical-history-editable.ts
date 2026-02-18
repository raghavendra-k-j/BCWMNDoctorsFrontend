import { Bool3 } from "@/core/utils/bool3";
import type { MedicalHistoryCategory, MedicalHistoryInputType, MedicalHistoryMaster } from "@/domain/medical-history/models/medical-history-master";
import type { PatientMedicalHistory } from "@/domain/medical-history/models/patient-medical-history";
import { computed, makeObservable, observable, runInAction } from "mobx";

export class MedicalHistoryEditable {

    readonly patientMedicalHistoryId: string | null;
    readonly medicalHistoryMasterId: string;
    readonly name: string;
    readonly inputType: MedicalHistoryInputType;
    readonly options: string[];
    readonly displayDefault: boolean;
    readonly displayOrder: number;
    selectedOptions: string[];
    since: string;
    isRisk: Bool3;
    notes: string;
    planOfManagement: string;
    readonly isNoDataItem: boolean;
    isVisible: boolean;
    manuallyAdded: boolean;

    constructor({
        patientMedicalHistoryId,
        medicalHistoryMasterId,
        name,
        inputType,
        options,
        displayDefault,
        displayOrder,
        selectedOptions,
        since,
        isRisk,
        notes,
        planOfManagement,
        isNoDataItem,
        isVisible,
        manuallyAdded,
    }: {
        patientMedicalHistoryId: string | null;
        medicalHistoryMasterId: string;
        name: string;
        inputType: MedicalHistoryInputType;
        options: string[];
        displayDefault: boolean;
        displayOrder: number;
        selectedOptions: string[];
        since: string;
        isRisk: boolean;
        notes: string;
        planOfManagement: string;
        isNoDataItem: boolean;
        isVisible: boolean;
        manuallyAdded: boolean;
    }) {
        this.patientMedicalHistoryId = patientMedicalHistoryId;
        this.medicalHistoryMasterId = medicalHistoryMasterId;
        this.name = name;
        this.inputType = inputType;
        this.options = options;
        this.displayDefault = displayDefault;
        this.displayOrder = displayOrder;
        this.selectedOptions = selectedOptions;
        this.since = since;
        this.isRisk = Bool3.fromBoolean(isRisk);
        this.notes = notes;
        this.planOfManagement = planOfManagement;
        this.isNoDataItem = isNoDataItem;
        this.isVisible = isVisible;
        this.manuallyAdded = manuallyAdded;
        makeObservable(this, {
            name: observable.ref,
            selectedOptions: observable.shallow,
            since: observable.ref,
            isRisk: observable.ref,
            notes: observable.ref,
            planOfManagement: observable.ref,
            isVisible: observable.ref,
            manuallyAdded: observable.ref,
            isSelected: computed,
        });
    }

    get isSelected() {
        if (this.selectedOptions.length === 0) {
            return false;
        }
        if (this.selectedOptions.length === 1) {
            const value = this.selectedOptions[0];
            // Empty string or whitespace-only is not selected
            if (!value || value.trim() === "") {
                return false;
            }
            return value.toLowerCase() !== "no";
        }
        return true;
    }

    toggleRisk() {
        this.isRisk = this.isRisk.toggle();
    }

    static fromMasterAndPatient(master: MedicalHistoryMaster, patient: PatientMedicalHistory | null | undefined, category: MedicalHistoryCategory) {
        let selectedOptions: string[] = [];
        let since: string = "";
        let isRisk: boolean = false;
        let notes: string = "";
        let planOfManagement: string = "";
        if (patient) {
            selectedOptions = patient.meddSelectedOption;
            since = patient.meddSince ?? "";
            isRisk = patient.meddIsRisk ?? false;
            notes = patient.meddNotes ?? "";
            planOfManagement = patient.meddPlanOfManagement ?? "";
        }
        const isNoDataItem = master.name === category.noDataName;
        // Visible by default if: displayDefault is true, OR the item has prior patient data, OR it's the noDataItem
        const isVisible = master.displayDefault || patient != null || isNoDataItem;
        return new MedicalHistoryEditable({
            patientMedicalHistoryId: patient?.medicalHistoryDataId ?? null,
            medicalHistoryMasterId: master.medicalHistoryMasterId,
            name: master.name,
            inputType: master.inputType,
            options: master.options,
            displayDefault: master.displayDefault,
            displayOrder: master.displayOrder,
            selectedOptions: selectedOptions,
            since: since,
            isRisk: isRisk,
            notes: notes,
            planOfManagement: planOfManagement,
            isNoDataItem: isNoDataItem,
            isVisible: isVisible,
            manuallyAdded: false,
        });
    }

    setVisible(value: boolean): void {
        runInAction(() => {
            this.isVisible = value;
        });
    }

    setManuallyAdded(value: boolean): void {
        runInAction(() => {
            this.manuallyAdded = value;
        });
    }


    setSince(value: string): void {
        runInAction(() => {
            this.since = value;
        });
    }

    setNotes(value: string): void {
        runInAction(() => {
            this.notes = value;
        });
    }

    setPlanOfManagement(value: string): void {
        runInAction(() => {
            this.planOfManagement = value;
        });
    }

    setSelectedOptions(value: string | string[]): void {
        runInAction(() => {
            if (this.inputType === "Multi Select") {
                this.selectedOptions = Array.isArray(value) ? value : [value];
            } else if (this.inputType === "Free Text") {
                // For free text, always store as single element array
                const textValue = Array.isArray(value) ? (value[0] || "") : value;
                this.selectedOptions = [textValue];
            } else {
                // Single Select
                this.selectedOptions = Array.isArray(value) ? (value.length > 0 ? [value[0]] : []) : [value];
            }
        });
    }
}


export function prepareEditableData(masterData: MedicalHistoryMaster[], patientData: PatientMedicalHistory[], category: MedicalHistoryCategory): MedicalHistoryEditable[] {
    const editableDataArray: MedicalHistoryEditable[] = [];
    const patientMap = new Map<string, PatientMedicalHistory>();
    for (const patientItem of patientData) {
        patientMap.set(patientItem.medicalHistoryMasterId, patientItem);
    }
    for (const master of masterData) {
        const patientItem = patientMap.get(master.medicalHistoryMasterId);
        if (patientData == undefined && !master.isActive) {
            continue;
        }
        const editableData = MedicalHistoryEditable.fromMasterAndPatient(master, patientItem, category);
        editableDataArray.push(editableData);
    }
    // Sort by displayOrder
    editableDataArray.sort((a, b) => a.displayOrder - b.displayOrder);
    return editableDataArray;
}

export function findNoDataItem(editableDataArray: MedicalHistoryEditable[]): MedicalHistoryEditable | null {
    const nonEditableItem = editableDataArray.find((item) => item.isNoDataItem);
    if (nonEditableItem) {
        return nonEditableItem;
    }
    return null;
}