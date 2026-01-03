import type { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { parsePastHistoryMaster, type PastHistoryMaster } from "@/domain/med-history/models/past-history";
import { clientApi } from "@/infra/api/client-api";
import { parseApiError } from "@/infra/api/api-error-utils";

const PAST_HISTORY_MASTER_ENDPOINT = '/sample-data/past-history-master.json';

export async function getPastHistoryMaster(): Promise<ResEither<AppError, PastHistoryMaster>> {
    try {
        const response = await clientApi.client.get(PAST_HISTORY_MASTER_ENDPOINT);
        const data = parsePastHistoryMaster(response.data);
        return ResEither.data(data);
    }
    catch (error) {
        logger.error("Failed to get past history master:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}