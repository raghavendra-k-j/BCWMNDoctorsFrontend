import type { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import type { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { filterNoDataItems, findNoDataItem, isNoDataItem, MedicalHistoryCategory, MedicalHistoryMasterSchema, type MedicalHistoryMaster } from "../models/medical-history-master";
import { PatientMedicalHistorySchema, type PatientMedicalHistory, type PatientMedicalHistorySaveReq } from "../models/patient-medical-history";

// Re-export utility functions for consumer convenience
export { filterNoDataItems, findNoDataItem, isNoDataItem };

// Endpoints
export const medicalHistoryMasterEndpoint = (category: string) => `dev/api/patient/medicalhistorymaster/${category}`;
export const getPatientMedicalHistoryEndpoint = (visitCategory: VisitInternalCategory, medicalHistoryCategory: MedicalHistoryCategory, patientId: string) => `dev/api/patient/medicalhistorydata/${patientId}/0/${visitCategory.medicalHistoryInternalValue}/${medicalHistoryCategory.internalValue}`;
export const createPatientMedicalHistoryEndpoint = () => `dev/api/patient/medicalhistorydata`;
export const updatePatientMedicalHistoryEndpoint = (visitCategory: VisitInternalCategory, medicalHistoryCategory: MedicalHistoryCategory, patientId: string) => `dev/api/patient/medicalhistorydata/${patientId}/0/${visitCategory.medicalHistoryInternalValue}/${medicalHistoryCategory.internalValue}`;

// Fetches the medical history master by category
export async function getMedicalHistoryMasterByCategory(category: MedicalHistoryCategory): Promise<ResEither<AppError, MedicalHistoryMaster[]>> {
    try {
        const response = await api.client.get(medicalHistoryMasterEndpoint(category.internalValue));
        return ResEither.data(MedicalHistoryMasterSchema.array().parse(response.data));
    }
    catch (e) {
        logger.error("Get Medical History Master", e);
        const apiError = parseApiError(e);
        return ResEither.error(apiError);
    }
}

// Fetches the patient's medical history by category and visit type
export async function getPatientMedicalHistory({
    patientId,
    visitCategory,
    medicalHistoryCategory,
}: {
    patientId: string;
    visitCategory: VisitInternalCategory;
    medicalHistoryCategory: MedicalHistoryCategory;
}): Promise<ResEither<AppError, PatientMedicalHistory[]>> {
    try {
        const response = await api.client.get(getPatientMedicalHistoryEndpoint(visitCategory, medicalHistoryCategory, patientId));
        return ResEither.data(PatientMedicalHistorySchema.array().parse(response.data));
    }
    catch (e) {
        logger.error("Get Patient Medical History", e);
        const apiError = parseApiError(e);
        return ResEither.error(apiError);
    }
}


// Creates a new patient's medical history
export async function createPatientMedicalHistory(req: PatientMedicalHistorySaveReq[]): Promise<ResEither<AppError, PatientMedicalHistory[]>> {
    try {
        const response = await api.client.post(createPatientMedicalHistoryEndpoint(), req);
        return ResEither.data(PatientMedicalHistorySchema.array().parse(response.data));
    }
    catch (e) {
        logger.error("Create Patient Medical History", e);
        const apiError = parseApiError(e);
        return ResEither.error(apiError);
    }
}

// Updates an existing patient's medical history
export async function updatePatientMedicalHistory({
    patientId,
    visitCategory,
    medicalHistoryCategory,
    req,
}: {
    patientId: string;
    visitCategory: VisitInternalCategory;
    medicalHistoryCategory: MedicalHistoryCategory;
    req: PatientMedicalHistorySaveReq[]
}): Promise<ResEither<AppError, PatientMedicalHistory[]>> {
    try {
        const response = await api.client.post(updatePatientMedicalHistoryEndpoint(visitCategory, medicalHistoryCategory, patientId), req);
        return ResEither.data(PatientMedicalHistorySchema.array().parse(response.data));
    }
    catch (e) {
        logger.error("Update Patient Medical History", e);
        const apiError = parseApiError(e);
        return ResEither.error(apiError);
    }
}