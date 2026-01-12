import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { 
    createObstetricHistoryEndpoint,
     getObstetricHistoryEndpoint,
      updateObstetricHistoryEndpoint,
    getObstetricSummaryEndpoint, 
    createObstetricSummaryEndpoint,
    updateObstetricSummaryEndpoint,
   
   
} from "./endpoints";
import { 
    ObstetricSummaryResponse,
    ObstetricHistoryItem,
    type ObstetricSummaryCreateReq,
    type ObstetricHistoryCreateReq
} from "./model";

/**
 * GET - Fetch obstetric summary for a patient
 */
export async function getObstetricSummary(patientId: number): Promise<ResEither<AppError, ObstetricSummaryResponse>> {
    try {
        logger.info("📡 Fetching obstetric summary for patient:", patientId);
        const response = await api.client.get(
            getObstetricSummaryEndpoint(patientId)
        );
        logger.info("✅ Obstetric summary fetch response:", response.data);
        return ResEither.data(ObstetricSummaryResponse.fromJson(response.data));
    } catch (error: any) {
        logger.error(" Error fetching obstetric summary:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/**
 * POST - Create obstetric summary for a patient (when no data exists)
 */
export async function createObstetricSummary(
    patientId: number, 
    req: Omit<ObstetricSummaryCreateReq, 'patientId' | 'pageNumber' | 'pageSize'>
): Promise<ResEither<AppError, ObstetricSummaryResponse>> {
    try {
        const payload: ObstetricSummaryCreateReq = {
            pageNumber: 0,
            pageSize: 10,
            patientId: patientId,
            gravida: req.gravida ?? null,
            para: req.para ?? null,
            totalTermBirths: req.totalTermBirths ?? null,
            totalPretermBirths: req.totalPretermBirths ?? null,
            totalAbortions: req.totalAbortions ?? null,
            totalLivingChildren: req.totalLivingChildren ?? null,
            totalMiscarriages: req.totalMiscarriages ?? null,
            totalEctopic: req.totalEctopic ?? null,
        };
        logger.info("Creating obstetric summary:", payload);
        const response = await api.client.post(
            createObstetricSummaryEndpoint(),
            payload
        );
        logger.info("Obstetric summary created:", response.data);
        return ResEither.data(ObstetricSummaryResponse.fromJson(response.data));
    } catch (error: any) {
        logger.error("Error creating obstetric summary:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/**
 * PUT - Update obstetric summary for a patient (when data already exists)
 */
export async function updateObstetricSummary(
    patientId: number, 
    req: Omit<ObstetricSummaryCreateReq, 'patientId' | 'pageNumber' | 'pageSize'>
): Promise<ResEither<AppError, ObstetricSummaryResponse>> {
    try {
        const payload: ObstetricSummaryCreateReq = {
            pageNumber: 0,
            pageSize: 10,
            patientId: patientId,
            gravida: req.gravida ?? null,
            para: req.para ?? null,
            totalTermBirths: req.totalTermBirths ?? null,
            totalPretermBirths: req.totalPretermBirths ?? null,
            totalAbortions: req.totalAbortions ?? null,
            totalLivingChildren: req.totalLivingChildren ?? null,
            totalMiscarriages: req.totalMiscarriages ?? null,
            totalEctopic: req.totalEctopic ?? null,
        };
        logger.info("💾 Updating obstetric summary:", payload);
        const response = await api.client.post(
            updateObstetricSummaryEndpoint(patientId),
            payload
        );
        logger.info("Obstetric summary updated:", response.data);
        return ResEither.data(ObstetricSummaryResponse.fromJson(response.data));
    } catch (error: any) {
        logger.error(" Error updating obstetric summary:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/**
 * GET - Fetch obstetric history for a patient
 */
export async function getObstetricHistory(patientId: number): Promise<ResEither<AppError, ObstetricHistoryItem[]>> {
    try {
        logger.info(" Fetching obstetric history for patient:", patientId);
        const response = await api.client.get(getObstetricHistoryEndpoint(patientId));
        logger.info(" Obstetric history fetch response:", response.data);
        const historyItems = Array.isArray(response.data) 
            ? response.data.map((item: any) => ObstetricHistoryItem.fromJson(item))
            : [];
        return ResEither.data(historyItems);
    } catch (error: any) {
        logger.error(" Error fetching obstetric history:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/**
 * POST - Create or update obstetric history for a patient
 */
export async function createObstetricHistory(
    patientId: number, 
    req: Omit<ObstetricHistoryCreateReq, 'patientId'>
): Promise<ResEither<AppError, ObstetricHistoryItem>> {
    try {
        const payload: ObstetricHistoryCreateReq = {
            patientId: patientId,
            pregnancyNo: req.pregnancyNo ?? null,
            pregnancyYear: req.pregnancyYear?.trim() || null,
            pregnancyOutcome: req.pregnancyOutcome?.trim() || null,
            gestationalAge: req.gestationalAge?.trim() || null,
            modeOfDelivery: req.modeOfDelivery?.trim() || null,
            babyGender: req.babyGender?.trim() || null,
            babyWeight: req.babyWeight?.trim() || null,
            risks: req.risks?.trim() || null,
            remarks: req.remarks?.trim() || null,
        };
        logger.info(" Payload for obstetric history:", payload);
        const response = await api.client.post(
            createObstetricHistoryEndpoint(),
            payload
        );
        logger.info("Obstetric history saved:", response.data);
        return ResEither.data(ObstetricHistoryItem.fromJson(response.data));
    } catch (error: any) {
        logger.error(" Error saving obstetric history:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
/**
 * PUT - Update obstetric history for a patient
 */
export async function updateObstetricHistory(
    patientId: number,
    pregnancyNo: number,
    req: Omit<ObstetricHistoryCreateReq, 'patientId' | 'pregnancyNo'>
): Promise<ResEither<AppError, ObstetricHistoryItem>> {
    try {
        const payload: ObstetricHistoryCreateReq = {
            patientId: patientId,
            pregnancyNo: pregnancyNo,
            pregnancyYear: req.pregnancyYear?.trim() || null,
            pregnancyOutcome: req.pregnancyOutcome?.trim() || null,
            gestationalAge: req.gestationalAge?.trim() || null,
            modeOfDelivery: req.modeOfDelivery?.trim() || null,
            babyGender: req.babyGender?.trim() || null,
            babyWeight: req.babyWeight?.trim() || null,
            risks: req.risks?.trim() || null,
            remarks: req.remarks?.trim() || null,
        };
        logger.info(" Updating obstetric history:", payload);
        const response = await api.client.post(
            updateObstetricHistoryEndpoint(patientId, pregnancyNo),
            payload
        );
        logger.info(" Obstetric history updated:", response.data);
        return ResEither.data(ObstetricHistoryItem.fromJson(response.data));
    } catch (error: any) {
        logger.error(" Error updating obstetric history:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}