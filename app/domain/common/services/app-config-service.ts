import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { pgUiConfigEndpoint } from "@/features/shared/endpoints/common";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { PgUiConfigSchema, type PgUiConfig } from "../models/pg-ui-config";

/**
 * Fetches payment gateway UI configuration for checkout.
 */
export async function getPgUiConfig(facilityId: string): Promise<ResEither<AppError, PgUiConfig>> {
    try {
        const response = await api.client.get(pgUiConfigEndpoint(facilityId));
        const config = PgUiConfigSchema.parse(response.data);
        return ResEither.data(config);
    } catch (error) {
        logger.error("Error fetching PG UI config:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
