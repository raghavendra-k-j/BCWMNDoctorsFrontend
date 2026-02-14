import type { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { MedicalHistoryCategory } from "@/domain/medical-history/models/medical-history-master";
import { getMedicalHistoryMasterByCategory, getPatientMedicalHistory } from "@/domain/medical-history/services/medical-history-service";
import { getPrescriptions } from "@/domain/prescriptions/services/prescription-service";
import type { PrescriptionDataProvider } from "../prescription/data-provider";
import type { AllMedicalHistoryDataProvider, MedicalHistoryDataProvider } from "./data-provider";


export function buildDataProviders({
    patientId,
    visitCategory,
}: {
    patientId: string;
    visitCategory: VisitInternalCategory;
}): AllMedicalHistoryDataProvider {
    const pastHistoryProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => getMedicalHistoryMasterByCategory(MedicalHistoryCategory.PAST_MEDICAL_HISTORY),
        loadPatientData: () => getPatientMedicalHistory({
            patientId: patientId,
            visitCategory: visitCategory,
            medicalHistoryCategory: MedicalHistoryCategory.PAST_MEDICAL_HISTORY
        })
    };

    const surgicalHistoryProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => getMedicalHistoryMasterByCategory(MedicalHistoryCategory.SURGICAL_HISTORY),
        loadPatientData: () => getPatientMedicalHistory({
            patientId: patientId,
            visitCategory: visitCategory,
            medicalHistoryCategory: MedicalHistoryCategory.SURGICAL_HISTORY
        })
    };

    const familyHistoryProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => getMedicalHistoryMasterByCategory(MedicalHistoryCategory.FAMILY_HISTORY),
        loadPatientData: () => getPatientMedicalHistory({
            patientId: patientId,
            visitCategory: visitCategory,
            medicalHistoryCategory: MedicalHistoryCategory.FAMILY_HISTORY
        })
    };

    const personalHistoryProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => getMedicalHistoryMasterByCategory(MedicalHistoryCategory.PERSONAL_HISTORY),
        loadPatientData: () => getPatientMedicalHistory({
            patientId: patientId,
            visitCategory: visitCategory,
            medicalHistoryCategory: MedicalHistoryCategory.PERSONAL_HISTORY
        })
    };

    const drugAllergiesProvider: MedicalHistoryDataProvider = {
        loadMasterData: () => getMedicalHistoryMasterByCategory(MedicalHistoryCategory.DRUG_ALLERGIES),
        loadPatientData: () => getPatientMedicalHistory({
            patientId: patientId,
            visitCategory: visitCategory,
            medicalHistoryCategory: MedicalHistoryCategory.DRUG_ALLERGIES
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