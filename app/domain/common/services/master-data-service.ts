import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { getApptTypesEndpoint, getClinicalCategoriesEndpoint } from "@/features/shared/endpoints/master-data";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { parseApptType, type ApptType } from "../models/appt-type";
import { parseClinicalCategory, type ClinicalCategory } from "../models/clinical-category";

export async function getClinicalCategories(): Promise<ResEither<AppError, ClinicalCategory[]>> {
    try {
        const response = await api.client.get(getClinicalCategoriesEndpoint);
        const categories = (response.data).map(parseClinicalCategory);
        return ResEither.data(categories);
    }
    catch (error) {
        logger.error('Error fetching clinical categories:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getApptTypes(): Promise<ResEither<AppError, ApptType[]>> {
    try {
        const response = await api.client.get(getApptTypesEndpoint);
        const types = (response.data).map(parseApptType);
        return ResEither.data(types);
    }
    catch (error) {
        logger.error('Error fetching appointment types:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}