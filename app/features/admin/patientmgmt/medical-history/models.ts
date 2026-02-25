import { MedicalHistoryCategory } from "@/domain/admin/medical-history-master/models";

// Enum to Hold the tabs of the medical history
export enum MedicalHistoryTab {
    OVERVIEW = "overview",
    PAST_HISTORY = "past-history",
    SURGICAL_HISTORY = "surgical-history",
    FAMILY_HISTORY = "family-history",
    PERSONAL_HISTORY = "personal-history",
    CURRENT_MEDICATIONS = "current-medications",
    DRUG_ALLERGIES = "drug-allergies",
}

// Mapping from MedicalHistoryTab to MedicalHistoryCategory
export const tabToCategoryMap: Record<MedicalHistoryTab, MedicalHistoryCategory | null> = {
    [MedicalHistoryTab.PAST_HISTORY]: MedicalHistoryCategory.PAST_MEDICAL_HISTORY,
    [MedicalHistoryTab.SURGICAL_HISTORY]: MedicalHistoryCategory.SURGICAL_HISTORY,
    [MedicalHistoryTab.FAMILY_HISTORY]: MedicalHistoryCategory.FAMILY_HISTORY,
    [MedicalHistoryTab.PERSONAL_HISTORY]: MedicalHistoryCategory.PERSONAL_HISTORY,
    [MedicalHistoryTab.DRUG_ALLERGIES]: MedicalHistoryCategory.DRUG_ALLERGY_HISTORY,
    [MedicalHistoryTab.CURRENT_MEDICATIONS]: null,
    [MedicalHistoryTab.OVERVIEW]: null,
};