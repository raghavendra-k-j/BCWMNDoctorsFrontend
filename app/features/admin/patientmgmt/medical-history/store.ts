import type { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { MedicalHistoryCategory, type MedicalHistoryMaster } from "@/domain/medical-history/models/medical-history-master";
import type { PatientMedicalHistory, PatientMedicalHistorySaveReq } from "@/domain/medical-history/models/patient-medical-history";
import type { PrescriptionDetailsSaveReq } from "@/domain/prescriptions/models/prescription";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { type PrescriptionDataProvider, PrescriptionDataStore } from "../prescription/store";
import { SharedMedicalHistoryStore } from "./shared-tab/store";

//#region Context and Hooks
export const MedicalHistoryDataContext = createContext<MedicalHistoryDataStore | null>(null);
export const useMedicalHistoryDataStore = () => {
    const store = useContext(MedicalHistoryDataContext);
    if (!store) {
        throw new Error("useMedicalHistoryDataStore must be used within MedicalHistoryDataContext.Provider");
    }
    return store;
}
//#endregion

//#region Types
export type AllMedicalHistoryData = {
    pastHistory: PatientMedicalHistorySaveReq[],
    surgicalHistory: PatientMedicalHistorySaveReq[],
    familyHistory: PatientMedicalHistorySaveReq[],
    personalHistory: PatientMedicalHistorySaveReq[],
    drugAllergies: PatientMedicalHistorySaveReq[],
    currentMedications: PrescriptionDetailsSaveReq[];
}

export type AllMedicalHistoryDataProvider = {
    pastHistoryProvider: MedicalHistoryDataProvider;
    surgicalHistoryProvider: MedicalHistoryDataProvider;
    familyHistoryProvider: MedicalHistoryDataProvider;
    personalHistoryProvider: MedicalHistoryDataProvider;
    drugAllergiesProvider: MedicalHistoryDataProvider;
    currentMedicationsProvider: PrescriptionDataProvider;
}

export type MasterDataLoader = () => Promise<ResEither<AppError, MedicalHistoryMaster[]>>;
export type PatientDataLoader = () => Promise<ResEither<AppError, PatientMedicalHistory[]>>;
export interface MedicalHistoryDataProvider {
    readonly loadMasterData: MasterDataLoader;
    readonly loadPatientData: PatientDataLoader;
}
//#endregion

//#region Store
export class MedicalHistoryDataStore {

    pastMedicalHistoryStore: SharedMedicalHistoryStore;
    surgicalHistoryStore: SharedMedicalHistoryStore;
    familyHistoryStore: SharedMedicalHistoryStore;
    personalHistoryStore: SharedMedicalHistoryStore;
    drugAllergiesStore: SharedMedicalHistoryStore;
    prescriptionStore: PrescriptionDataStore;

    isMounted: boolean = false;

    constructor() {
        this.pastMedicalHistoryStore = new SharedMedicalHistoryStore({
            category: MedicalHistoryCategory.PAST_MEDICAL_HISTORY,
        });
        this.surgicalHistoryStore = new SharedMedicalHistoryStore({
            category: MedicalHistoryCategory.SURGICAL_HISTORY,
        });
        this.familyHistoryStore = new SharedMedicalHistoryStore({
            category: MedicalHistoryCategory.FAMILY_HISTORY,
        });
        this.personalHistoryStore = new SharedMedicalHistoryStore({
            category: MedicalHistoryCategory.PERSONAL_HISTORY,
        });
        this.drugAllergiesStore = new SharedMedicalHistoryStore({
            category: MedicalHistoryCategory.DRUG_ALLERGIES,
        });
        this.prescriptionStore = new PrescriptionDataStore();
        makeObservable(this, {
            isMounted: observable.ref,
        });
    }

    mount() {
        runInAction(() => {
            this.isMounted = true;
        });
    }

    unmount() {
        runInAction(() => {
            this.isMounted = false;
        });
    }


    setDataProvider(dataProvider: AllMedicalHistoryDataProvider) {
        this.pastMedicalHistoryStore.setDataProvider(dataProvider.pastHistoryProvider);
        this.surgicalHistoryStore.setDataProvider(dataProvider.surgicalHistoryProvider);
        this.familyHistoryStore.setDataProvider(dataProvider.familyHistoryProvider);
        this.personalHistoryStore.setDataProvider(dataProvider.personalHistoryProvider);
        this.drugAllergiesStore.setDataProvider(dataProvider.drugAllergiesProvider);
        this.prescriptionStore.setDataProvider(dataProvider.currentMedicationsProvider);
    }

    getData({ patientId, visitType, visitId, doctorId, }: { patientId: string, visitType: string, visitId: string, doctorId: string }): AllMedicalHistoryData {
        const data = {
            pastHistory: this.pastMedicalHistoryStore.getData({
                patientId: patientId,
                visitType: visitType,
                visitId: visitId,
            }),
            surgicalHistory: this.surgicalHistoryStore.getData({
                patientId: patientId,
                visitType: visitType,
                visitId: visitId,
            }),
            familyHistory: this.familyHistoryStore.getData({
                patientId: patientId,
                visitType: visitType,
                visitId: visitId,
            }),
            personalHistory: this.personalHistoryStore.getData({
                patientId: patientId,
                visitType: visitType,
                visitId: visitId,
            }),
            drugAllergies: this.drugAllergiesStore.getData({
                patientId: patientId,
                visitType: visitType,
                visitId: visitId,
            }),
            currentMedications: this.prescriptionStore.getData({
                doctorId: doctorId,
                patientId: patientId,
                visitId: visitId,
                visitType: visitType,
                isCurrentMedication: true,
            }),
        }
        return data;
    }
}