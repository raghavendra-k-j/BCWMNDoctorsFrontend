import type { AppError } from "@/core/error/app-error";
import type { ResEither } from "@/core/utils/res-either";
import { MedicalHistoryCategory } from "@/domain/medical-history/models/med-history-category";
import type { MedHistoryMasterListItem } from "@/domain/medical-history/models/med-history-master";
import type { PatientMedHistoryRes, VisitCategoryMedHistorySummary } from "@/domain/medical-history/models/patient-med-history";
import type { PatientMedHistoryUpsertReq } from "@/domain/medical-history/models/patient-med-history-upsert";
import type { PrescriptionDetailsSaveReq } from "@/domain/prescriptions/models/prescription-upsert";
import type { PrescriptionDataProvider } from "../prescription/store";


// Enum to Hold the tabs of the medical history
// Code Review: COMPLETED
export enum MedicalHistoryTab {
    PAST_MEDICAL_HISTORY = "PAST_MEDICAL_HISTORY",
    SURGICAL_HISTORY = "SURGICAL_HISTORY",
    FAMILY_HISTORY = "FAMILY_HISTORY",
    PERSONAL_HISTORY = "PERSONAL_HISTORY",
    CURRENT_MEDICATIONS = "CURRENT_MEDICATIONS",
    DRUG_ALLERGIES = "DRUG_ALLERGIES",
}


// Mapping from MedicalHistoryTab to MedicalHistoryCategory
// Code Review: COMPLETED
export const tabToCategoryMap: Record<MedicalHistoryTab, MedicalHistoryCategory | null> = {
    [MedicalHistoryTab.PAST_MEDICAL_HISTORY]: MedicalHistoryCategory.PAST_MEDICAL_HISTORY,
    [MedicalHistoryTab.SURGICAL_HISTORY]: MedicalHistoryCategory.SURGICAL_HISTORY,
    [MedicalHistoryTab.FAMILY_HISTORY]: MedicalHistoryCategory.FAMILY_HISTORY,
    [MedicalHistoryTab.PERSONAL_HISTORY]: MedicalHistoryCategory.PERSONAL_HISTORY,
    [MedicalHistoryTab.DRUG_ALLERGIES]: MedicalHistoryCategory.DRUG_ALLERGIES,
    [MedicalHistoryTab.CURRENT_MEDICATIONS]: null,
};


// Change Request Data Holder
// Code Review: COMPLETED
export type AllMedicalHistoryData = {
    pastHistory: PatientMedHistoryUpsertReq;
    surgicalHistory: PatientMedHistoryUpsertReq;
    familyHistory: PatientMedHistoryUpsertReq;
    personalHistory: PatientMedHistoryUpsertReq;
    drugAllergies: PatientMedHistoryUpsertReq;
    currentMedications: PrescriptionDetailsSaveReq[];
}


// Data Provider Interface
// Code Review: COMPLETED
export type AllMedicalHistoryDataProvider = {
    pastHistoryProvider: MedicalHistoryDataProvider;
    surgicalHistoryProvider: MedicalHistoryDataProvider;
    familyHistoryProvider: MedicalHistoryDataProvider;
    personalHistoryProvider: MedicalHistoryDataProvider;
    drugAllergiesProvider: MedicalHistoryDataProvider;
    currentMedicationsProvider: PrescriptionDataProvider;
}


// Data Provider Type Definitions
// Code Review: COMPLETED
export type MasterDataLoader = () => Promise<ResEither<AppError, MedHistoryMasterListItem[]>>;
export type PatientDataLoader = () => Promise<ResEither<AppError, PatientMedHistoryRes>>;
export type VisitCategoryMedHistorySummaryLoader = () => Promise<ResEither<AppError, VisitCategoryMedHistorySummary[]>>;
export type VisitMedHistoryDetailsLoader = {
    loadMasterData: () => Promise<ResEither<AppError, MedHistoryMasterListItem[]>>;
    loadPatientData: (visitId: string | null) => Promise<ResEither<AppError, PatientMedHistoryRes>>;
}

// Data Provider Interface
// Code Review: COMPLETED
export interface MedicalHistoryDataProvider {
    readonly loadMasterData: MasterDataLoader;
    readonly loadPatientData: PatientDataLoader;
    readonly loadVisitCategoryMedHistorySummary?: VisitCategoryMedHistorySummaryLoader | null;
    readonly loadVisitMedHistoryDetails?: VisitMedHistoryDetailsLoader | null;
}