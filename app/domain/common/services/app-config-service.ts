import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { pgUiConfigEndpoint } from "@/features/shared/endpoints/common";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { parsePGUIConfig, type PGUIConfig } from "../models/pg-ui-config";

/**
 * Fetches payment gateway UI configuration for checkout.
 * 
 * @param facilityId - The facility ID to fetch config for
 * @returns PGUIConfig containing checkout UI settings
 */
export async function getPGUIConfig(facilityId: number): Promise<ResEither<AppError, PGUIConfig>> {
    try {
        const response = await api.client.get(pgUiConfigEndpoint(facilityId));
        const config = parsePGUIConfig(response.data);
        return ResEither.data(config);
    } catch (error) {
        logger.error("Error fetching PG UI config:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
