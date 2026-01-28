import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { pgUiConfigDataEndpoint } from "@/features/shared/endpoints/common";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { PgUiDataSchema, type PgUiData } from "../models/pg-ui-config";

/**
 * Fetches payment gateway UI data for checkout.
 */
export async function getPgUiData(facilityId: string): Promise<ResEither<AppError, PgUiData>> {
    try {
        const response = await api.client.get(pgUiConfigDataEndpoint(facilityId));
        const config = PgUiDataSchema.parse(response.data);
        return ResEither.data(config);
    } catch (error) {
        logger.error("Error fetching PG UI config:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
