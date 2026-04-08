import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import {
    createPregnancyEndpoint,
    updatePregnancyEndpoint,
    getPregnancyByPatientIdEndpoint,
} from "./enpoints";

// ============================================================================
// TYPES
// ============================================================================

export type PregnancyDetailsDto = {
    patientPregId?: number | null;
    patientId: string;
    lmpDate?: string | null;
    eddDate?: string | null;
    scanEDD?: string | null;
    endDate?: string | null;
    outCome?: string | null;
    conceptionMode?: string | null;
    gestationAge?: string | null;
    updatedAt?: string | null;
};

// ============================================================================
// SERVICE FUNCTIONS
// ============================================================================

/**
 * GET - Fetch pregnancy details by patient ID
 */
export async function getPregnancyByPatientId(
    patientId: number | string
): Promise<ResEither<AppError, PregnancyDetailsDto | null>> {
    try {
        logger.info("Fetching pregnancy for patient:", patientId);

        const response = await api.client.get(
            getPregnancyByPatientIdEndpoint(patientId)
        );

        logger.info("Pregnancy fetch success:", response.data);

        if (!response.data || Object.keys(response.data).length === 0) {
            return ResEither.data(null);
        }

        return ResEither.data(response.data[0] as PregnancyDetailsDto);
    } catch (error) {
        if ((error as any)?.response?.status === 404) {
            logger.info("No pregnancy found (404)");
            return ResEither.data(null);
        }

        logger.error("Error fetching pregnancy:", error);
        return ResEither.error(parseApiError(error));
    }
}

/**
 * POST - Create new pregnancy
 */
export async function createPregnancy(
    payload: PregnancyDetailsDto
): Promise<ResEither<AppError, PregnancyDetailsDto>> {
    try {
        const req = {
            patientId: payload.patientId,
            lmpDate: payload.lmpDate?.trim() || null,
            eddDate: payload.eddDate?.trim() || null,
            scanEDD: payload.scanEDD?.trim() || null,
            endDate: payload.endDate?.trim() || null,
            outCome: typeof payload.outCome === 'object' ? (payload.outCome as any)?.value?.trim() || null : payload.outCome?.trim() || null,
            conceptionMode: payload.conceptionMode?.trim() || null,
            gestationAge: payload.gestationAge?.trim() || null,
        };

        logger.info("Creating pregnancy for patient:", payload.patientId);
        logger.info("Request:", req);

        const response = await api.client.post(createPregnancyEndpoint(), req);

        logger.info("Pregnancy created:", response.data);

        return ResEither.data(response.data as PregnancyDetailsDto);
    } catch (error) {
        logger.error("Error creating pregnancy:", error);
        return ResEither.error(parseApiError(error));
    }
}

/**
 * POST - Update existing pregnancy
 */
export async function updatePregnancy(
    patientId: string,
    patientPregId: number,
    payload: PregnancyDetailsDto
): Promise<ResEither<AppError, PregnancyDetailsDto>> {
    try {
        const req = {
            patientId: patientId,
            patientPregId: patientPregId,
            lmpDate: payload.lmpDate?.trim() || null,
            eddDate: payload.eddDate?.trim() || null,
            scanEDD: payload.scanEDD?.trim() || null,
            endDate: payload.endDate?.trim() || null,
            outCome: typeof payload.outCome === 'object' ? (payload.outCome as any)?.value?.trim() || null : payload.outCome?.trim() || null,
            conceptionMode: payload.conceptionMode?.trim() || null,
            gestationAge: payload.gestationAge?.trim() || null,
        };

        const endpoint = updatePregnancyEndpoint(patientId, patientPregId);

        logger.info("Updating pregnancy:", { patientId, patientPregId });
        logger.info("Request:", req);
        logger.info("Endpoint:", endpoint);

        const response = await api.client.post(endpoint, req);

        logger.info("Pregnancy updated:", response.data);

        return ResEither.data(response.data as PregnancyDetailsDto);
    } catch (error) {
        logger.error("Error updating pregnancy:", error);
        return ResEither.error(parseApiError(error));
    }
}