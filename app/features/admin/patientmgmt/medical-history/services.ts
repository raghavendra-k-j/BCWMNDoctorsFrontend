import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { 
    getMedicalHistoryEndpoint, 
    createMedicalHistoryEndpoint 
} from "./endpoint";
import { 
    MedicalHistoryResponse, 
    type MedicalHistoryCreateReq
} from "./model";

/**
 * GET - Fetch medical history for a patient
 * Endpoint: /dev/api/patients/medicalhistory/{patientId}
 */
export async function getMedicalHistory(patientId: number): Promise<ResEither<AppError, MedicalHistoryResponse>> {
    try {
        logger.info("📡 Fetching medical history for patient:", patientId);
        logger.info("Request URL:", getMedicalHistoryEndpoint(patientId));

        const response = await api.client.get(
            getMedicalHistoryEndpoint(patientId)
        );

        logger.info("✅ Medical history fetch response:", response.data);
        
        return ResEither.data(MedicalHistoryResponse.fromJson(response.data));
    } catch (error: any) {
        logger.error("❌ Error fetching medical history:", error);
        logger.error("Error details:", {
            message: error.message,
            response: error.response?.data,
            status: error.response?.status
        });
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/**
 * POST - Create or update medical history for a patient
 * Endpoint: /dev/api/patients/medicalhistory
 */
export async function updateMedicalHistory(
    patientId: number, 
    req: Omit<MedicalHistoryCreateReq, 'patientId' | 'pageNumber' | 'pageSize'>
): Promise<ResEither<AppError, MedicalHistoryResponse>> {
    try {
        // Build the complete payload matching backend response field names
        // Convert empty strings to null
        const payload: MedicalHistoryCreateReq = {
            // pageNumber: 0,
            // pageSize: 10,
            patientId: patientId,
            pastHistory: req.pastHistory?.trim() || null,
            pastHistoryHasRisk: req.pastHistoryHasRisk ?? false,
            personalHistory: req.personalHistory?.trim() || null,
            personalHistoryHasRisk: req.personalHistoryHasRisk ?? false,
            familyHistory: req.familyHistory?.trim() || null,
            familyHistoryHasRisk: req.familyHistoryHasRisk ?? false,
            presentMedication: req.presentMedication?.trim() || null,
            allergies: req.allergies?.trim() || null,
            surgicalHistory: req.surgicalHistory?.trim() || null,
        };
        
        // Debug: Log each field to see what's being sent
        logger.info("📝 Payload field details:", {
            pastHistory: payload.pastHistory,
            pastHistoryHasRisk: payload.pastHistoryHasRisk,
            personalHistory: payload.personalHistory,
            personalHistoryHasRisk: payload.personalHistoryHasRisk,
            familyHistory: payload.familyHistory,
            familyHistoryHasRisk: payload.familyHistoryHasRisk,
            presentMedication: payload.presentMedication,
            allergies: payload.allergies,
            surgicalHistory: payload.surgicalHistory,
        });

        logger.info("💾 Creating medical history for patient:", patientId);
        logger.info("Request payload:", JSON.stringify(payload, null, 2));
        logger.info("Request URL:", createMedicalHistoryEndpoint());

        const response = await api.client.post(
            createMedicalHistoryEndpoint(), 
            payload
        );

        logger.info("✅ Medical history saved successfully:", response.data);
        
        return ResEither.data(MedicalHistoryResponse.fromJson(response.data));
    } catch (error: any) {
        logger.error("❌ Error saving medical history:", error);
        logger.error("Error details:", {
            message: error.message,
            response: error.response?.data,
            status: error.response?.status
        });
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}