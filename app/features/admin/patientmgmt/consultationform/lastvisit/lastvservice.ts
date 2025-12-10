// ============================================
// Last Visit Status API Services
// ============================================

import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { fetchLastVisitEndpoint } from "./lastvistitenpoint";
import {
    LastVisitApiResponseSchema,
    parseLastVisitResponse,
    type LastVisitData,
} from "./lastvmodel";

// ============ FETCH LAST VISIT STATUS ============

export async function fetchLastVisit(
    patientId: number,
    visitId: number
): Promise<ResEither<AppError, LastVisitData>> {
    try {
        logger.info("Fetching last visit status", { patientId, visitId });
        
        const response = await api.client.get(
            fetchLastVisitEndpoint(patientId, visitId),
            {
                headers: {
                    'accept': '*/*'
                }
            }
        );
        
        logger.info("Raw last visit API response:", response.data);
        
        // Parse and transform the API response
        const apiResponse = LastVisitApiResponseSchema.parse(response.data);
        const lastVisitData = parseLastVisitResponse(apiResponse);
        
        logger.info("Last visit fetched successfully", { visitId: lastVisitData.visitId });
        return ResEither.data(lastVisitData);
    } catch (error) {
        logger.error("Error fetching last visit:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}