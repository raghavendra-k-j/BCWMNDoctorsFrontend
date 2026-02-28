import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { MedicalHistoryCategory } from "@/domain/medical-history/models/med-history-category";
import { queryMedHistoryMastersByCategory } from "@/domain/medical-history/services/med-history-master-service";
import { queryPatientMedHistory, queryVisitCategoryMedHistorySummary } from "@/domain/medical-history/services/patient-med-history-service";
import { getPrescriptions, getPrescriptionSummaryByPatient } from "@/domain/prescriptions/services/prescription-service";
import type { PrescriptionDataProvider } from "../prescription/store";
import { MedicalHistoryTab, type AllMedicalHistoryDataProvider, type MedicalHistoryDataProvider } from "./models";


/**
 * Build the data providers for the medical history
 */
export function buildDataProviders({
    patientId,
    visitCategory,
    visitHeaderId,
    visitId,
    pregnancyEpisodeId
}: {
    patientId: string;
    visitCategory: VisitInternalCategory;
    visitHeaderId: string | null;
    visitId: string | null;
    pregnancyEpisodeId: string | null,
}): AllMedicalHistoryDataProvider {

    const pastHistoryProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => queryMedHistoryMastersByCategory(MedicalHistoryCategory.PAST_MEDICAL_HISTORY),
        loadPatientData: () => queryPatientMedHistory({
            patientId: patientId,
            visitCategory: visitCategory.value,
            pregnancyEpisodeId: getResolvedPregnancyEpisodeIdForPatientDataLoading({
                pregnancyEpisodeId: pregnancyEpisodeId,
                visitCategory: visitCategory,
            }),
            visitId: getResolvedVisitIdForDataLoading({
                tab: MedicalHistoryTab.PAST_MEDICAL_HISTORY,
                visitCategory: visitCategory,
                visitId: visitHeaderId,
            }),
            category: MedicalHistoryCategory.PAST_MEDICAL_HISTORY.value,
        })
    };

    const surgicalHistoryProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => queryMedHistoryMastersByCategory(MedicalHistoryCategory.SURGICAL_HISTORY),
        loadPatientData: () => queryPatientMedHistory({
            patientId: patientId,
            visitCategory: visitCategory.value,
            pregnancyEpisodeId: getResolvedPregnancyEpisodeIdForPatientDataLoading({
                pregnancyEpisodeId: pregnancyEpisodeId,
                visitCategory: visitCategory,
            }),
            visitId: getResolvedVisitIdForDataLoading({
                tab: MedicalHistoryTab.SURGICAL_HISTORY,
                visitCategory: visitCategory,
                visitId: visitHeaderId,
            }),
            category: MedicalHistoryCategory.SURGICAL_HISTORY.value,
        })
    };

    const familyHistoryProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => queryMedHistoryMastersByCategory(MedicalHistoryCategory.FAMILY_HISTORY),
        loadPatientData: () => queryPatientMedHistory({
            patientId: patientId,
            visitCategory: visitCategory.value,
            pregnancyEpisodeId: getResolvedPregnancyEpisodeIdForPatientDataLoading({
                pregnancyEpisodeId: pregnancyEpisodeId,
                visitCategory: visitCategory,
            }),
            visitId: getResolvedVisitIdForDataLoading({
                tab: MedicalHistoryTab.FAMILY_HISTORY,
                visitCategory: visitCategory,
                visitId: visitHeaderId,
            }),
            category: MedicalHistoryCategory.FAMILY_HISTORY.value,
        })
    };

    const personalHistoryProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => queryMedHistoryMastersByCategory(MedicalHistoryCategory.PERSONAL_HISTORY),
        loadPatientData: () => queryPatientMedHistory({
            patientId: patientId,
            visitCategory: visitCategory.value,
            pregnancyEpisodeId: getResolvedPregnancyEpisodeIdForPatientDataLoading({
                pregnancyEpisodeId: pregnancyEpisodeId,
                visitCategory: visitCategory,
            }),
            visitId: getResolvedVisitIdForDataLoading({
                tab: MedicalHistoryTab.PERSONAL_HISTORY,
                visitCategory: visitCategory,
                visitId: visitHeaderId,
            }),
            category: MedicalHistoryCategory.PERSONAL_HISTORY.value,
        }),
        loadVisitCategoryMedHistorySummary: () => queryVisitCategoryMedHistorySummary({
            patientId: patientId,
            visitCategory: visitCategory.value,
            medHistoryCategory: MedicalHistoryCategory.PERSONAL_HISTORY.value,
            excludeVisitId: visitHeaderId ?? undefined,
        }),
        loadVisitMedHistoryDetails: {
            loadMasterData: () => queryMedHistoryMastersByCategory(MedicalHistoryCategory.PERSONAL_HISTORY),
            loadPatientData: (visitId: string | null) => {
                return queryPatientMedHistory({
                    patientId: patientId,
                    visitCategory: visitCategory.value,
                    pregnancyEpisodeId: getResolvedPregnancyEpisodeIdForPatientDataLoading({
                        pregnancyEpisodeId: pregnancyEpisodeId,
                        visitCategory: visitCategory,
                    }),
                    visitId: getResolvedVisitIdForDataLoading({
                        tab: MedicalHistoryTab.PERSONAL_HISTORY,
                        visitCategory: visitCategory,
                        visitId: visitId,
                    }),
                    category: MedicalHistoryCategory.PERSONAL_HISTORY.value,
                });
            },
        }
    };

    const drugAllergiesProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => queryMedHistoryMastersByCategory(MedicalHistoryCategory.DRUG_ALLERGIES),
        loadPatientData: () => queryPatientMedHistory({
            patientId: patientId,
            visitCategory: visitCategory.value,
            pregnancyEpisodeId: getResolvedPregnancyEpisodeIdForPatientDataLoading({
                pregnancyEpisodeId: pregnancyEpisodeId,
                visitCategory: visitCategory,
            }),
            visitId: getResolvedVisitIdForDataLoading({
                tab: MedicalHistoryTab.DRUG_ALLERGIES,
                visitCategory: visitCategory,
                visitId: visitHeaderId,
            }),
            category: MedicalHistoryCategory.DRUG_ALLERGIES.value,
        }),
    };

    const currentMedicationsProvider: PrescriptionDataProvider = {
        loadPrescriptions: () => getPrescriptions({
            patientId: patientId,
            visitId: getResolvedVisitIdForDataLoading({
                tab: MedicalHistoryTab.CURRENT_MEDICATIONS,
                visitCategory: visitCategory,
                visitId: visitId,
            }),
            visitType: visitCategory,
        }),
        visitsPrescriptionSummary: () => getPrescriptionSummaryByPatient({ 
            patientId: patientId,
            excludeVisitId: visitId,
        }),
        loadVisitPrescriptions: (visitId: string) => getPrescriptions({
            patientId: patientId,
            visitId: visitId,
            visitType: visitCategory,
        }),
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
    if (tab == MedicalHistoryTab.CURRENT_MEDICATIONS && visitCategory == VisitInternalCategory.GYNAE) {
        return true;
    }
    // For gynae visit, personal history is visit scoped
    if (tab == MedicalHistoryTab.PERSONAL_HISTORY && visitCategory == VisitInternalCategory.GYNAE) {
        return true;
    }
    return false;
}


function getResolvedVisitIdForDataLoading({
    tab,
    visitCategory,
    visitId,
}: {
    tab: MedicalHistoryTab;
    visitCategory: VisitInternalCategory;
    visitId: string | null;
}) {
    //For OBSTETRICS visit, everthing is visitCategory scoped
    if (visitCategory === VisitInternalCategory.OBSTETRICS) {
        // If visit id is provided, throw error for clarity
        if (visitId) {
            throw new Error("Visit id is not required for obstetrics visit");
        }
        return null;
    }
    //For GYNAE visit, except personal history and current medications, everything is visit scoped
    if (visitCategory === VisitInternalCategory.GYNAE) {
        if (tab === MedicalHistoryTab.PERSONAL_HISTORY || tab === MedicalHistoryTab.CURRENT_MEDICATIONS) {
            return visitId;
        }
        return null;
    }
    throw new Error("Invalid visit category");
}


function getResolvedPregnancyEpisodeIdForPatientDataLoading({
    pregnancyEpisodeId,
    visitCategory,
}: {
    pregnancyEpisodeId: string | null;
    visitCategory: VisitInternalCategory;
}) {
    // For obstetrics visit, everthing is pregnancyEpisodeId scoped
    if (visitCategory === VisitInternalCategory.OBSTETRICS) {
        if (!pregnancyEpisodeId) {
            throw new Error("Pregnancy episode id is required for obstetrics visit");
        }
        return pregnancyEpisodeId;
    }
    // For gynae visit, no pregnancyEpisodeId is associated
    return null;
}