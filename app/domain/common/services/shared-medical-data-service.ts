import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { ApptType } from "../models/appt-type";
import { ClinicalCategory } from "../models/clinical-category";

const getClinicalCategoriesEndpoint = 'dev/api/v2/appointments/clinical-categories';
const getAppointmentTypesEndpoint = 'dev/api/v2/appointments/appointment-types';

export async function getClinicalCategories(): Promise<ResEither<AppError, ClinicalCategory[]>> {
    try {
        const response = await api.client.get(getClinicalCategoriesEndpoint);
        const categories = (response.data as any[]).map(ClinicalCategory.fromJson);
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
        const response = await api.client.get(getAppointmentTypesEndpoint);
        const types = (response.data as any[]).map(ApptType.fromJson);
        return ResEither.data(types);
    }
    catch (error) {
        logger.error('Error fetching appointment types:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}