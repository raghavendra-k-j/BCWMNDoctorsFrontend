import type { AppError } from "@/core/error/app-error";
import type { ResEither } from "@/core/utils/res-either";
import type { PrescriptionDetails, PrescriptionDetailsSaveReq } from "@/domain/prescriptions/models/prescription";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { PrescriptionEditable } from "./models";

export const PrescriptionDataContext = createContext<PrescriptionDataStore | null>(null);
export const usePrescriptionDataStore = () => {
    const store = useContext(PrescriptionDataContext);
    if (!store) {
        throw new Error("usePrescriptionDataStore must be used within PrescriptionDataContext");
    }
    return store;
}

export interface PrescriptionDataProvider {
    loadPrescriptions: () => Promise<ResEither<AppError, PrescriptionDetails[]>>;
}

export class PrescriptionDataStore {


    editableList: PrescriptionEditable[] = [];
    editingPrescription: PrescriptionEditable | null = null;
    isUpsertModalOpen: boolean = false;
    loadState: DataState<void> = DataState.init();
    private _dataProvider: PrescriptionDataProvider | null = null;

    constructor() {
        makeObservable(this, {
            editableList: observable.shallow,
            editingPrescription: observable.ref,
            isUpsertModalOpen: observable,
            loadState: observable.ref,
        });
    }

    getData({
        doctorId,
        patientId,
        visitId,
        visitType,
        isCurrentMedication
    }: {
        doctorId: string,
        patientId: string,
        visitId: string,
        visitType: string,
        isCurrentMedication: boolean
    }): PrescriptionDetailsSaveReq[] {
        const items: PrescriptionDetailsSaveReq[] = [];
        this.editableList.forEach(item => {
            items.push({
                prescriptionId: "",
                doctorId: doctorId,
                patientId: patientId,
                visitId: visitId,
                visitType: visitType,
                isCurrentMedication: isCurrentMedication,
                medName: item.medName,
                dose: item.dose,
                frequency: item.frequency,
                duration: item.duration,
                instructions: item.instructions,
                meanTime: item.medIntakeTiming,
            });
        });
        return items;
    }

    setDataProvider(dataProvider: PrescriptionDataProvider) {
        this._dataProvider = dataProvider;
    }

    startAddingPrescription() {
        runInAction(() => {
            this.editingPrescription = null;
            this.isUpsertModalOpen = true;
        });
    }

    startEditingPrescription(prescription: PrescriptionEditable) {
        runInAction(() => {
            this.editingPrescription = prescription;
            this.isUpsertModalOpen = true;
        });
    }

    closeUpsertModal() {
        runInAction(() => {
            this.isUpsertModalOpen = false;
            this.editingPrescription = null;
        });
    }

    deletePrescription(prescription: PrescriptionEditable): void {
        runInAction(() => {
            this.editableList = this.editableList.filter(p => p.prescriptionId !== prescription.prescriptionId);
        });
    }


    get dataProvider() {
        if (!this._dataProvider) {
            throw new Error("Data provider is not set");
        }
        return this._dataProvider;
    }

    get isDataProviderReady() {
        return this._dataProvider !== null;
    }
}