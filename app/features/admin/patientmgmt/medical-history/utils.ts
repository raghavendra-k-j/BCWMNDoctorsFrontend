import type { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { MedicalHistoryCategory } from "@/domain/medical-history/models/med-history-category";
import type { PatientMedHistoryRes } from "@/domain/medical-history/models/patient-med-history";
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
    previousVisitHeaderId,
    visitId,
    pregnancyEpisodeId
}: {
    patientId: string;
    visitCategory: VisitInternalCategory;
    visitHeaderId: string | null;
    previousVisitHeaderId: string | null;
    visitId: string | null;
    pregnancyEpisodeId: string | null,
}): AllMedicalHistoryDataProvider {

    const pastHistoryProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => queryMedHistoryMastersByCategory(MedicalHistoryCategory.PAST_MEDICAL_HISTORY),
        loadPatientData: () => loadPatientMedHistoryData({
            patientId,
            tab: MedicalHistoryTab.PAST_MEDICAL_HISTORY,
            category: MedicalHistoryCategory.PAST_MEDICAL_HISTORY,
            visitCategory,
            visitHeaderId,
            previousVisitHeaderId,
            pregnancyEpisodeId,
        })
    };

    const surgicalHistoryProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => queryMedHistoryMastersByCategory(MedicalHistoryCategory.SURGICAL_HISTORY),
        loadPatientData: () => loadPatientMedHistoryData({
            patientId,
            tab: MedicalHistoryTab.SURGICAL_HISTORY,
            category: MedicalHistoryCategory.SURGICAL_HISTORY,
            visitCategory,
            visitHeaderId,
            previousVisitHeaderId,
            pregnancyEpisodeId,
        })
    };

    const familyHistoryProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => queryMedHistoryMastersByCategory(MedicalHistoryCategory.FAMILY_HISTORY),
        loadPatientData: () => loadPatientMedHistoryData({
            patientId,
            tab: MedicalHistoryTab.FAMILY_HISTORY,
            category: MedicalHistoryCategory.FAMILY_HISTORY,
            visitCategory,
            visitHeaderId,
            previousVisitHeaderId,
            pregnancyEpisodeId,
        })
    };

    const personalHistoryProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => queryMedHistoryMastersByCategory(MedicalHistoryCategory.PERSONAL_HISTORY),
        loadPatientData: () => loadPatientMedHistoryData({
            patientId,
            tab: MedicalHistoryTab.PERSONAL_HISTORY,
            category: MedicalHistoryCategory.PERSONAL_HISTORY,
            visitCategory,
            visitHeaderId,
            previousVisitHeaderId,
            pregnancyEpisodeId,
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
        loadPatientData: () => loadPatientMedHistoryData({
            patientId,
            tab: MedicalHistoryTab.DRUG_ALLERGIES,
            category: MedicalHistoryCategory.DRUG_ALLERGIES,
            visitCategory,
            visitHeaderId,
            previousVisitHeaderId,
            pregnancyEpisodeId,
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
    if (tab == MedicalHistoryTab.CURRENT_MEDICATIONS && visitCategory == VisitInternalCategory.GYNAE) {
        return true;
    }
    if (tab == MedicalHistoryTab.PERSONAL_HISTORY && visitCategory == VisitInternalCategory.GYNAE) {
        return true;
    }
    return false;
}

/** Whether the tab is a medical-history category that uses visitHeaderId for gynae visits */
function isGyneVisitHeaderScopedHistoryTab(tab: MedicalHistoryTab): boolean {
    return tab === MedicalHistoryTab.PAST_MEDICAL_HISTORY
        || tab === MedicalHistoryTab.SURGICAL_HISTORY
        || tab === MedicalHistoryTab.FAMILY_HISTORY
        || tab === MedicalHistoryTab.PERSONAL_HISTORY
        || tab === MedicalHistoryTab.DRUG_ALLERGIES;
}

/**
 * Loads patient medical history data, handling the gynae seed-from-previous-visit logic.
 * When a new gynae visit has no visitHeaderId yet, pre-fills from the previous visit's data
 * (stripped of IDs so items appear as new/unselected).
 */
async function loadPatientMedHistoryData({
    patientId,
    tab,
    category,
    visitCategory,
    visitHeaderId,
    previousVisitHeaderId,
    pregnancyEpisodeId,
}: {
    patientId: string;
    tab: MedicalHistoryTab;
    category: MedicalHistoryCategory;
    visitCategory: VisitInternalCategory;
    visitHeaderId: string | null;
    previousVisitHeaderId: string | null;
    pregnancyEpisodeId: string | null;
}): Promise<ResEither<AppError, PatientMedHistoryRes>> {
    const resolvedPregnancyEpisodeId = getResolvedPregnancyEpisodeIdForPatientDataLoading({
        pregnancyEpisodeId,
        visitCategory,
    });

    if (shouldUsePreviousGyneSeed(tab, visitCategory, visitHeaderId)) {
        if (!previousVisitHeaderId) {
            return ResEither.data<PatientMedHistoryRes, AppError>(createEmptyPatientMedHistoryRes());
        }
        const response = await queryPatientMedHistory({
            patientId,
            visitCategory: visitCategory.value,
            pregnancyEpisodeId: resolvedPregnancyEpisodeId,
            visitId: previousVisitHeaderId,
            category: category.value,
        });
        if (response.isError()) {
            return response;
        }
        return ResEither.data<PatientMedHistoryRes, AppError>(sanitizeSeedPatientMedHistoryRes(response.getData()));
    }

    return queryPatientMedHistory({
        patientId,
        visitCategory: visitCategory.value,
        pregnancyEpisodeId: resolvedPregnancyEpisodeId,
        visitId: getResolvedVisitIdForDataLoading({
            tab,
            visitCategory,
            visitId: visitHeaderId,
        }),
        category: category.value,
    });
}

/** Returns an empty PatientMedHistoryRes with no items and no comments */
function createEmptyPatientMedHistoryRes(): PatientMedHistoryRes {
    return {
        items: [],
        comments: null,
    };
}

/**
 * Strips patientMedHistoryId and createdAt from seed data so the UI treats items
 * as new/unselected (not tied to the previous visit).
 */
function sanitizeSeedPatientMedHistoryRes(data: PatientMedHistoryRes): PatientMedHistoryRes {
    return {
        comments: data.comments,
        items: data.items.map((item) => ({
            ...item,
            patientMedHistoryId: null,
            createdAt: null,
        })),
    };
}

/**
 * For new gynae visits (no visitHeaderId yet), determines if patient med history
 * should be seeded from the previous gynae visit's data.
 */
function shouldUsePreviousGyneSeed(
    tab: MedicalHistoryTab,
    visitCategory: VisitInternalCategory,
    visitHeaderId: string | null,
) {
    if (visitCategory !== VisitInternalCategory.GYNAE || visitHeaderId) {
        return false;
    }
    return tab === MedicalHistoryTab.PAST_MEDICAL_HISTORY
        || tab === MedicalHistoryTab.SURGICAL_HISTORY
        || tab === MedicalHistoryTab.FAMILY_HISTORY
        || tab === MedicalHistoryTab.DRUG_ALLERGIES;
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
    // For GYNAE visit, current medications use visit number while all patient-med-history categories use visitHeaderId.
    if (visitCategory === VisitInternalCategory.GYNAE) {
        if (tab === MedicalHistoryTab.CURRENT_MEDICATIONS) {
            return visitId;
        }
        if (isGyneVisitHeaderScopedHistoryTab(tab)) {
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