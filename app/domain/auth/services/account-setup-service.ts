import type { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { parseAccountSetupStatus, type AccountSetupStatus } from "@/domain/common/models/account-setup-status";
import { acceptConsentEndpoint, getAccountSetupStatusEndpoint } from "@/features/shared/endpoints/account-setup";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";

export async function getAccountSetupStatus(): Promise<ResEither<AppError, AccountSetupStatus>> {
    try {
        const response = await api.client.get(getAccountSetupStatusEndpoint);
        const data = parseAccountSetupStatus(response.data);
        return ResEither.data(data);
    }
    catch (error) {
        logger.error("Failed to get account setup status:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function acceptConsent(): Promise<ResEither<AppError, void>> {
    try {
        await api.client.post(acceptConsentEndpoint);
        return ResEither.data(undefined);
    }
    catch (error) {
        logger.error("Failed to accept consent:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}