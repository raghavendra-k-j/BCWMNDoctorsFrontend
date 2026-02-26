import type { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import type { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { MedicalHistoryCategory } from "@/domain/medical-history/models/med-history-category";
import type { MedHistoryMasterListItem } from "@/domain/medical-history/models/med-history-master";
import type { PatientMedHistoryRes, VisitCategoryMedHistorySummary } from "@/domain/medical-history/models/patient-med-history";
import type { PatientMedHistoryUpsertReq } from "@/domain/medical-history/models/patient-med-history-upsert";
import type { PrescriptionDetailsSaveReq } from "@/domain/prescriptions/models/prescription-upsert";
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
    pastHistory: PatientMedHistoryUpsertReq;
    surgicalHistory: PatientMedHistoryUpsertReq;
    familyHistory: PatientMedHistoryUpsertReq;
    personalHistory: PatientMedHistoryUpsertReq;
    drugAllergies: PatientMedHistoryUpsertReq;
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

export type MasterDataLoader = () => Promise<ResEither<AppError, MedHistoryMasterListItem[]>>;
export type PatientDataLoader = () => Promise<ResEither<AppError, PatientMedHistoryRes>>;
export type VisitCategoryMedHistorySummaryLoader = () => Promise<ResEither<AppError, VisitCategoryMedHistorySummary[]>>;
export interface MedicalHistoryDataProvider {
    readonly loadMasterData: MasterDataLoader;
    readonly loadPatientData: PatientDataLoader;
    readonly loadVisitCategoryMedHistorySummary?: VisitCategoryMedHistorySummaryLoader | null;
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

    visitCategory: VisitInternalCategory;
    isMounted: boolean = false;

    constructor({ visitCategory }: { visitCategory: VisitInternalCategory }) {
        this.visitCategory = visitCategory;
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
            isMounted: observable,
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

    getData({ 
        patientId, 
        visitType, 
        visitId, 
        pregnancyEpisodeId,
        doctorId 
    }: { 
        patientId: string, 
        visitType: string,
        visitId: string | null,
        pregnancyEpisodeId: string | null,
        doctorId: string
    }): AllMedicalHistoryData {
        const buildReq = (store: SharedMedicalHistoryStore): PatientMedHistoryUpsertReq => ({
            patientId: patientId,
            visitCategory: visitType,
            pregnancyEpisodeId: pregnancyEpisodeId,
            visitId: visitId,
            category: store.category.value,
            items: store.getUpsertItems(),
        });

        const data: AllMedicalHistoryData = {
            pastHistory: buildReq(this.pastMedicalHistoryStore),
            surgicalHistory: buildReq(this.surgicalHistoryStore),
            familyHistory: buildReq(this.familyHistoryStore),
            personalHistory: buildReq(this.personalHistoryStore),
            drugAllergies: buildReq(this.drugAllergiesStore),
            currentMedications: this.prescriptionStore.getData({
                doctorId: doctorId,
                patientId: patientId,
                visitId: visitId ?? "",
                visitType: visitType,
                isCurrentMedication: true,
            }),
        }
        return data;
    }

    async reloadAll() {
        await Promise.all([
            this.pastMedicalHistoryStore.loadInitData(),
            this.surgicalHistoryStore.loadInitData(),
            this.familyHistoryStore.loadInitData(),
            this.personalHistoryStore.loadInitData(),
            this.drugAllergiesStore.loadInitData(),
            this.prescriptionStore.loadData(),
        ]);
    }
}