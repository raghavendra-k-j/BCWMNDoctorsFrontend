import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { MedicalHistoryCategory } from "@/domain/medical-history/models/med-history-category";
import { queryMedHistoryMastersByCategory } from "@/domain/medical-history/services/med-history-master-service";
import { queryPatientMedHistory, queryPatientMedHistoryVisitSummary } from "@/domain/medical-history/services/patient-med-history-service";
import { getPrescriptions } from "@/domain/prescriptions/services/prescription-service";
import type { PrescriptionDataProvider } from "../prescription/store";
import { MedicalHistoryTab } from "./models";
import type { AllMedicalHistoryDataProvider, MedicalHistoryDataProvider } from "./store";

/**
 * Build the data providers for the medical history
 */
export function buildDataProviders({
    patientId,
    visitCategory,
    visitId,
    pregnancyEpisodeId
}: {
    patientId: string;
    visitCategory: VisitInternalCategory;
    visitId: string | null,
    pregnancyEpisodeId: string | null,
}): AllMedicalHistoryDataProvider {

    const pastHistoryProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => queryMedHistoryMastersByCategory(MedicalHistoryCategory.PAST_MEDICAL_HISTORY),
        loadPatientData: () => queryPatientMedHistory({
            patientId: patientId,
            visitCategory: visitCategory.value,
            pregnancyEpisodeId: pregnancyEpisodeId,
            visitId: visitId,
            category: MedicalHistoryCategory.PAST_MEDICAL_HISTORY.value,
        })
    };

    const surgicalHistoryProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => queryMedHistoryMastersByCategory(MedicalHistoryCategory.SURGICAL_HISTORY),
        loadPatientData: () => queryPatientMedHistory({
            patientId: patientId,
            visitCategory: visitCategory.value,
            pregnancyEpisodeId: pregnancyEpisodeId,
            visitId: visitId,
            category: MedicalHistoryCategory.SURGICAL_HISTORY.value,
        })
    };

    const familyHistoryProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => queryMedHistoryMastersByCategory(MedicalHistoryCategory.FAMILY_HISTORY),
        loadPatientData: () => queryPatientMedHistory({
            patientId: patientId,
            visitCategory: visitCategory.value,
            pregnancyEpisodeId: pregnancyEpisodeId,
            visitId: visitId,
            category: MedicalHistoryCategory.FAMILY_HISTORY.value,
        })
    };

    const personalHistoryProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => queryMedHistoryMastersByCategory(MedicalHistoryCategory.PERSONAL_HISTORY),
        loadPatientData: () => queryPatientMedHistory({
            patientId: patientId,
            visitCategory: visitCategory.value,
            pregnancyEpisodeId: pregnancyEpisodeId,
            visitId: visitId,
            category: MedicalHistoryCategory.PERSONAL_HISTORY.value,
        }),
        loadVisitsMedHistorySummaryList: () => queryPatientMedHistoryVisitSummary({
            patientId: patientId,
            category: MedicalHistoryCategory.PERSONAL_HISTORY.value,
        }),
    };

    const drugAllergiesProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => queryMedHistoryMastersByCategory(MedicalHistoryCategory.DRUG_ALLERGIES),
        loadPatientData: () => queryPatientMedHistory({
            patientId: patientId,
            visitCategory: visitCategory.value,
            pregnancyEpisodeId: pregnancyEpisodeId,
            visitId: visitId,
            category: MedicalHistoryCategory.DRUG_ALLERGIES.value,
        })
    };

    const currentMedicationsProvider: PrescriptionDataProvider = {
        loadPrescriptions: () => getPrescriptions({
            patientId: patientId,
            visitId: "0",
            visitType: visitCategory,
        })
    };

    return {
        pastHistoryProvider: pastHistoryProvider,
        surgicalHistoryProvider: surgicalHistoryProvider,
        familyHistoryProvider: familyHistoryProvider,
        personalHistoryProvider: personalHistoryProvider,
        drugAllergiesProvider: drugAllergiesProvider,
        currentMedicationsProvider: currentMedicationsProvider,
    };
}


// Determine weather the tab is visit scoped or not
export function isVisitScopedTab(tab: MedicalHistoryTab, visitCategory: VisitInternalCategory): boolean {
    // For gynae visit, current medications is visit scoped
    if(tab == MedicalHistoryTab.CURRENT_MEDICATIONS && visitCategory == VisitInternalCategory.GYNAE) {
        return true;
    }
    // For gynae visit, personal history is visit scoped
    if(tab == MedicalHistoryTab.PERSONAL_HISTORY && visitCategory == VisitInternalCategory.GYNAE) {
        return true;
    }
    return false;
}