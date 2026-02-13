import { Bool3 } from "@/core/utils/bool3";
import { computed, makeObservable, observable, runInAction } from "mobx";
import type { MedicalHistoryInputType, MedicalHistoryMaster } from "./domain/models/medical-history-master";
import type { PatientMedicalHistory } from "./domain/models/patient-medical-history";

export class MedicalHistoryEditable {
    
    readonly medicalHistoryMasterId: string;
    readonly name: string;
    readonly inputType: MedicalHistoryInputType;
    readonly options: string[];
    selectedOptions: string[];
    since: string;
    isRisk: Bool3;
    notes: string;
    planOfManagement: string;

    constructor({
        medicalHistoryMasterId,
        name,
        inputType,
        options,
        selectedOptions,
        since,
        isRisk,
        notes,
        planOfManagement
    }: {
        medicalHistoryMasterId: string;
        name: string;
        inputType: MedicalHistoryInputType;
        options: string[];
        selectedOptions: string[];
        since: string;
        isRisk: boolean;
        notes: string;
        planOfManagement: string;
    }) {
        this.medicalHistoryMasterId = medicalHistoryMasterId;
        this.name = name;
        this.inputType = inputType;
        this.options = options;
        this.selectedOptions = selectedOptions;
        this.since = since;
        this.isRisk = Bool3.fromBoolean(isRisk);
        this.notes = notes;
        this.planOfManagement = planOfManagement;
        makeObservable(this, {
            name: observable.ref,
            selectedOptions: observable.shallow,
            since: observable.ref,
            isRisk: observable.ref,
            notes: observable.ref,
            planOfManagement: observable.ref,
            isSelected: computed,
        });
    }

    get isSelected() {
        if(this.selectedOptions.length === 0) {
            return false;
        }
        if(this.selectedOptions.length === 1) {
           return this.selectedOptions[0].toLowerCase() !== "no";
        }
        return true;
    }

    toggleRisk() {
        this.isRisk = this.isRisk.toggle();
    }

    static fromMasterAndPatient(master: MedicalHistoryMaster, patient: PatientMedicalHistory | null | undefined) {
        let selectedOptions: string[] = [];
        let since: string = "";
        let isRisk: boolean = false;
        let notes: string = "";
        let planOfManagement: string = "";
        if(patient) {
            selectedOptions = patient.meddSelectedOptions;
            since = patient.meddSince ?? "";
            isRisk = patient.meddIsRisk ?? false;
            notes = patient.meddNotes ?? "";
            planOfManagement = patient.meddPlanOfManagement ?? "";
        }
        return new MedicalHistoryEditable({
            medicalHistoryMasterId: master.medicalHistoryMasterId,
            name: master.name,
            inputType: master.inputType,
            options: master.options,
            selectedOptions: selectedOptions,
            since: since,
            isRisk: isRisk,
            notes: notes,
            planOfManagement: planOfManagement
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
            } else {
                this.selectedOptions = Array.isArray(value) ? (value.length > 0 ? [value[0]] : []) : [value];
            }
        });
    }
}


export function prepareEditableData(masterData: MedicalHistoryMaster[], patientData: PatientMedicalHistory[]): MedicalHistoryEditable[] {
    const editableDataArray: MedicalHistoryEditable[] = [];
    const patientMap = new Map<string, PatientMedicalHistory>();
    for(const patientItem of patientData) {
        patientMap.set(patientItem.medicalHistoryMasterId, patientItem);
    }
    for(const master of masterData) {
        const patientItem = patientMap.get(master.medicalHistoryMasterId);
        if(patientData == undefined && !master.isActive) {
            continue;
        }
        const editableData = MedicalHistoryEditable.fromMasterAndPatient(master, patientItem);
        editableDataArray.push(editableData);
    }
    return editableDataArray;
}