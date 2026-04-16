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
    getConditionsEndpoint,


} from "../endpoints/endpoints";
import {
    ObstetricSummaryResponse,
    ObstetricHistoryItem,
    type ObstetricSummaryCreateReq,
    type ObstetricHistoryCreateReq,
    type ConditionResponse
} from "../model/model";

/**
 * GET - Fetch obstetric summary for a patient
 */
export async function getObstetricSummary(patientId: string): Promise<ResEither<AppError, ObstetricSummaryResponse>> {
    try {
        logger.info("Fetching obstetric summary for patient:", patientId);
        const response = await api.client.get(
            getObstetricSummaryEndpoint(patientId)
        );
        logger.info(" Obstetric summary fetch response:", response.data);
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
    patientId: string,
    req: Omit<ObstetricSummaryCreateReq, 'patientId' | 'pageNumber' | 'pageSize'>
): Promise<ResEither<AppError, ObstetricSummaryResponse>> {
    try {
        const payload: ObstetricSummaryCreateReq = {
            pageNumber: 0,
            pageSize: 10,
            patientId: patientId,
            gravida: req.gravida,
            para: req.para,
            totalTermBirths: req.totalTermBirths,
            totalPretermBirths: req.totalPretermBirths,
            totalAbortions: req.totalAbortions,
            totalLivingChildren: req.totalLivingChildren,
            totalMiscarriages: req.totalMiscarriages,
            ectopic: req.ectopic,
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
    patientId: string,
    req: Omit<ObstetricSummaryCreateReq, 'patientId' | 'pageNumber' | 'pageSize'>
): Promise<ResEither<AppError, ObstetricSummaryResponse>> {
    try {
        const payload: ObstetricSummaryCreateReq = {
            pageNumber: 0,
            pageSize: 10,
            patientId: patientId,
            gravida: req.gravida,
            para: req.para,
            totalTermBirths: req.totalTermBirths,
            totalPretermBirths: req.totalPretermBirths,
            totalAbortions: req.totalAbortions,
            totalLivingChildren: req.totalLivingChildren,
            totalMiscarriages: req.totalMiscarriages,
            ectopic: req.ectopic,
        };
        logger.info("Updating obstetric summary:", payload);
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
export async function getObstetricHistory(patientId: string): Promise<ResEither<AppError, ObstetricHistoryItem[]>> {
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
    patientId: string,
    req: Omit<ObstetricHistoryCreateReq, 'patientId'> & { conceptionMethod?: string }
): Promise<ResEither<AppError, ObstetricHistoryItem>> {
    try {
        // Transform risks - handle if it's already an array or needs parsing from string
        let risksArray: any[] = [];
        if (Array.isArray(req.risks)) {
            logger.info("📝 Using structured risks payload (Create):", req.risks);
            risksArray = req.risks;
        } else {
            risksArray = (String(req.risks || "").trim())
                .split(",")
                .map((r: string) => r.trim())
                .filter((r: string) => r.length > 0)
                .map((complication: string) => ({
                    complication,
                    isRisk: true,
                    planOfmanagement: ""
                }));
        }

        // Transform fetus data from comma-separated strings to structured array
        const outcomes = (req.pregnancyOutcome?.trim() || "").split(",").map(s => s.trim()).filter(s => s);
        const deliveryModes = (req.modeOfDelivery?.trim() || "").split(",").map(s => s.trim()).filter(s => s);
        const genders = (req.babyGender?.trim() || "").split(",").map(s => s.trim()).filter(s => s);
        const weights = (req.babyWeight?.trim() || "").split(",").map(s => s.trim()).filter(s => s);

        const maxFetusCount = Math.max(outcomes.length, deliveryModes.length, genders.length, weights.length);
        const fetusDetailsArray = [];

        for (let i = 0; i < maxFetusCount; i++) {
            fetusDetailsArray.push({
                outCome: outcomes[i] || "",
                deliveryMode: deliveryModes[i] || "",
                gender: genders[i] || "",
                weight: parseFloat(weights[i]) || 0
            });
        }

        // Build structured backend payload
        const backendPayload = {
            patientId: patientId,
            pregnancyNo: req.pregnancyNo ?? 0,
            pregnancyYear: req.pregnancyYear?.trim() || "",
            gestationalAge: req.gestationalAge?.trim() || "",
            risks: risksArray,
            remarks: req.remarks?.trim() || "",
            conceptionMode: (req as any).conceptionMethod || "",
            fetusCount: fetusDetailsArray.length > 0 ? fetusDetailsArray.length : null,
            fetusDetails: fetusDetailsArray,
            tearDetails: (req as any).tearDetails || ""
        };

        logger.info(" Payload for obstetric history:", backendPayload);
        const response = await api.client.post(
            createObstetricHistoryEndpoint(),
            backendPayload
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
    patientId: string,
    pregnancyNo: number,
    req: Omit<ObstetricHistoryCreateReq, 'patientId' | 'pregnancyNo'> & { conceptionMethod?: string }
): Promise<ResEither<AppError, ObstetricHistoryItem>> {
    try {
        // Transform risks - handle if it's already an array or needs parsing from string
        let risksArray: any[] = [];
        if (Array.isArray(req.risks)) {
            logger.info("📝 Using structured risks payload (Update):", req.risks);
            risksArray = req.risks;
        } else {
            risksArray = (String(req.risks || "").trim())
                .split(",")
                .map((r: string) => r.trim())
                .filter((r: string) => r.length > 0)
                .map((complication: string) => ({
                    complication,
                    isRisk: true,
                    planOfmanagement: ""
                }));
        }

        // Transform fetus data from comma-separated strings to structured array
        const outcomes = (req.pregnancyOutcome?.trim() || "").split(",").map(s => s.trim()).filter(s => s);
        const deliveryModes = (req.modeOfDelivery?.trim() || "").split(",").map(s => s.trim()).filter(s => s);
        const genders = (req.babyGender?.trim() || "").split(",").map(s => s.trim()).filter(s => s);
        const weights = (req.babyWeight?.trim() || "").split(",").map(s => s.trim()).filter(s => s);

        const maxFetusCount = Math.max(outcomes.length, deliveryModes.length, genders.length, weights.length);
        const fetusDetailsArray = [];

        for (let i = 0; i < maxFetusCount; i++) {
            fetusDetailsArray.push({
                outCome: outcomes[i] || "",
                deliveryMode: deliveryModes[i] || "",
                gender: genders[i] || "",
                weight: parseFloat(weights[i]) || 0
            });
        }

        // Build structured backend payload
        const backendPayload = {
            patientId: patientId,
            pregnancyNo: pregnancyNo,
            pregnancyYear: req.pregnancyYear?.trim() || "",
            gestationalAge: req.gestationalAge?.trim() || "",
            risks: risksArray,
            remarks: req.remarks?.trim() || "",
            conceptionMode: (req as any).conceptionMethod || "",
            fetusCount: fetusDetailsArray.length > 0 ? fetusDetailsArray.length : null,
            fetusDetails: fetusDetailsArray,
            tearDetails: (req as any).tearDetails || ""
        };

        logger.info(" Updating obstetric history:", backendPayload);
        const response = await api.client.post(
            updateObstetricHistoryEndpoint(patientId, pregnancyNo),
            backendPayload
        );
        logger.info(" Obstetric history updated:", response.data);
        return ResEither.data(ObstetricHistoryItem.fromJson(response.data));
    } catch (error: any) {
        logger.error(" Error updating obstetric history:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/**
 * GET - Fetch conditions
 */
export async function getConditions(applicable: string, type: string): Promise<ResEither<AppError, ConditionResponse[]>> {
    try {
        const url = getConditionsEndpoint(applicable, type);
        logger.info(`Fetching conditions for ${applicable}/${type}`);
        const response = await api.client.get(url);
        // Response is array of ConditionResponse
        return ResEither.data(response.data);
    } catch (error: any) {
        logger.error("Error fetching conditions:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
