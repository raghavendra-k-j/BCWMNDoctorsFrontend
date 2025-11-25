import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { getMedicalHistoryEndpoint, createMedicalHistoryEndpoint, updateMedicalHistoryEndpoint } from "../../../features/shared/endpoints/medicalhistory-enpoints";

export type MedicalHistoryDto = {
    patientId: number;
    pastHistory?: string | null;
    personalHistory?: string | null;
    familyHistory?: string | null;
    presentMedication?: string | null;
    allergies?: string | null;
    surgicalHistory?: string | null;
    pastHistoryHasRisk?: boolean;
    personalHistoryHasRisk?: boolean;
    familyHistoryHasRisk?: boolean;
};

/**
 * GET - Fetch medical history for a patient
 * Endpoint: /dev/api/patients/medicalhistory/{patientId}
 */
export async function getMedicalHistory(patientId: number): Promise<ResEither<AppError, MedicalHistoryDto | null>> {
    try {
        logger.info("📡 Fetching medical history for patient:", patientId);
        logger.info("Request URL:", getMedicalHistoryEndpoint(patientId));

        const response = await api.client.get(
            getMedicalHistoryEndpoint(patientId)
        );

        logger.info("✅ Medical history fetch response:", response.data);
        
        return ResEither.data(response.data as MedicalHistoryDto);
    } catch (error: any) {
        logger.error("❌ Error fetching medical history:", error);
        logger.error("Error details:", {
            message: error.message,
            response: error.response?.data,
            status: error.response?.status
        });
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

/**
 * POST - Create medical history for a patient
 * Endpoint: /dev/api/patients/medicalhistory
 */
export async function createMedicalHistory(payload: MedicalHistoryDto): Promise<ResEither<AppError, MedicalHistoryDto>> {
    try {
        // Build the complete payload matching backend response field names
        // Convert empty strings to null
        const patientId = payload.patientId;
        const req = {
            patientId: patientId,
            pastHistory: payload.pastHistory?.trim() || null,
            pastHistoryHasRisk: payload.pastHistoryHasRisk ?? false,
            personalHistory: payload.personalHistory?.trim() || null,
            personalHistoryHasRisk: payload.personalHistoryHasRisk ?? false,
            familyHistory: payload.familyHistory?.trim() || null,
            familyHistoryHasRisk: payload.familyHistoryHasRisk ?? false,
            presentMedication: payload.presentMedication?.trim() || null,
            allergies: payload.allergies?.trim() || null,
            surgicalHistory: payload.surgicalHistory?.trim() || null,
        };
        
        // Debug: Log each field to see what's being sent
        logger.info("📝 Payload field details:", {
            pastHistory: req.pastHistory,
            pastHistoryHasRisk: req.pastHistoryHasRisk,
            personalHistory: req.personalHistory,
            personalHistoryHasRisk: req.personalHistoryHasRisk,
            familyHistory: req.familyHistory,
            familyHistoryHasRisk: req.familyHistoryHasRisk,
            presentMedication: req.presentMedication,
            allergies: req.allergies,
            surgicalHistory: req.surgicalHistory,
        });

        logger.info("💾 Creating medical history for patient:", patientId);
        logger.info("Request payload:", JSON.stringify(req, null, 2));
        logger.info("Request URL:", createMedicalHistoryEndpoint());

        const response = await api.client.post(
            createMedicalHistoryEndpoint(), 
            req
        );

        logger.info("✅ Medical history saved successfully:", response.data);
        
        return ResEither.data(response.data as MedicalHistoryDto);
    } catch (error: any) {
        logger.error("❌ Error saving medical history:", error);
        logger.error("Error details:", {
            message: error.message,
            response: error.response?.data,
            status: error.response?.status
        });
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

/**
 * POST - Update medical history for a patient
 * Endpoint: /dev/api/patients/medicalhistory
 */
export async function updateMedicalHistory(patientId: number, payload: MedicalHistoryDto): Promise<ResEither<AppError, MedicalHistoryDto>> {
    try {
        const res = await api.client.post(updateMedicalHistoryEndpoint(patientId), payload);
        return ResEither.data(res.data as MedicalHistoryDto);
    } catch (err) {
        logger.error("updateMedicalHistory error", err);
        return ResEither.error(AppError.fromAny(err));
    }
}