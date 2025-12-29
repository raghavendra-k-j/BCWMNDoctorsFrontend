import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import type { UserType } from "@/domain/common/models/user-type";
import { getConsentDocumentEndpoint, getWebpageByIdEndpoint, getWebpageBySlugEndpoint, updateWebpageEndpoint } from "@/features/shared/endpoints/webpage";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import type { WebPageDetails } from "../models/webpage-details";
import { parseWebPageDetails } from "../models/webpage-details";
import type { WebPageUpsertReq } from "../models/webpage-upsert-models";

export async function updateWebPage(facilityId: string, webpageId: string, req: WebPageUpsertReq): Promise<ResEither<AppError, WebPageDetails>> {
    try {
        const response = await api.client.post(updateWebpageEndpoint(facilityId, webpageId), req);
        return ResEither.data(parseWebPageDetails(response.data));
    }
    catch (error) {
        logger.error("Error updating webpage:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


export async function getWebPageById(facilityId: string, webpageId: string): Promise<ResEither<AppError, WebPageDetails>> {
    try {
        const response = await api.client.get(getWebpageByIdEndpoint(facilityId, webpageId));
        return ResEither.data(parseWebPageDetails(response.data));
    }
    catch (error) {
        logger.error("Error fetching webpage by id:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getWebPageBySlug(facilityId: string, webpageSlug: string): Promise<ResEither<AppError, WebPageDetails>> {
    try {
        const response = await api.client.get(getWebpageBySlugEndpoint(facilityId, webpageSlug));
        return ResEither.data(parseWebPageDetails(response.data));
    }
    catch (error) {
        logger.error("Error fetching webpage by slug:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getConsentDocument(facilityId: string, userType: UserType): Promise<ResEither<AppError, WebPageDetails>> {
    try {
        const response = await api.client.get(getConsentDocumentEndpoint(facilityId, userType.value));
        return ResEither.data(parseWebPageDetails(response.data));
    }
    catch (error) {
        logger.error("Error fetching consent document:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
