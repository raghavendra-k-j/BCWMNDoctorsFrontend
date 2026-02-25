import { AppError } from '@/core/error/app-error';
import { logger } from '@/core/utils/logger';
import { ResEither } from '@/core/utils/res-either';
import { DeactivateEntityReqSchema, type DeactivateEntityReq } from '@/domain/common/models/deactivate-entity-req';
import { PagedRes } from '@/domain/common/models/paged-res';
import { MedHistoryMasterDetailsSchema, MedHistoryMasterListItemSchema, type MedHistoryMasterDetails, type MedHistoryMasterListItem } from '@/domain/medical-history/models/med-history-master';
import { MedHistoryMasterUpsertReqSchema, QueryMedHistoryReqSchema, type MedHistoryMasterUpsertReq, type QueryMedHistoryReq } from '@/domain/medical-history/models/med-history-master-upsert';
import {
    createMedHistoryMasterEndpoint,
    deactivateMedHistoryMasterEndpoint,
    getMaxDisplayOrderEndpoint,
    getMedHistoryMasterDetailsEndpoint,
    queryMedHistoryMastersEndpoint,
    updateMedHistoryMasterEndpoint,
} from '@/features/shared/endpoints/med-history-endpoints';
import { api } from '@/infra/api/api';
import { parseApiError } from '@/infra/api/api-error-utils';
import type { MedicalHistoryCategory } from '../models/med-history-category';

// Creates a new medical history master
export async function createMedHistoryMaster(req: MedHistoryMasterUpsertReq): Promise<ResEither<AppError, MedHistoryMasterDetails>> {
    try {
        const parsedReq = MedHistoryMasterUpsertReqSchema.parse(req);
        const response = await api.client.post(createMedHistoryMasterEndpoint(), parsedReq);
        const details = MedHistoryMasterDetailsSchema.parse(response.data);
        return ResEither.data(details);
    }
    catch (error) {
        logger.error('Error creating medical history master:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Updates an existing medical history master
export async function updateMedHistoryMaster(medHistoryMasterId: string, req: MedHistoryMasterUpsertReq): Promise<ResEither<AppError, MedHistoryMasterDetails>> {
    try {
        const parsedReq = MedHistoryMasterUpsertReqSchema.parse(req);
        const response = await api.client.post(updateMedHistoryMasterEndpoint(medHistoryMasterId), parsedReq);
        const details = MedHistoryMasterDetailsSchema.parse(response.data);
        return ResEither.data(details);
    }
    catch (error) {
        logger.error('Error updating medical history master:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Deactivates a medical history master
export async function deactivateMedHistoryMaster(medHistoryMasterId: string, req: DeactivateEntityReq): Promise<ResEither<AppError, void>> {
    try {
        const parsedReq = DeactivateEntityReqSchema.parse(req);
        await api.client.post(deactivateMedHistoryMasterEndpoint(medHistoryMasterId), parsedReq);
        return ResEither.data(undefined);
    }
    catch (error) {
        logger.error('Error deactivating medical history master:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Queries medical history masters with pagination and filtering
export async function queryMedHistoryMasters(req: QueryMedHistoryReq): Promise<ResEither<AppError, PagedRes<MedHistoryMasterListItem>>> {
    try {
        const parsedReq = QueryMedHistoryReqSchema.parse(req);
        const response = await api.client.post(queryMedHistoryMastersEndpoint(), parsedReq);
        const result = PagedRes.fromJson(response.data, MedHistoryMasterListItemSchema.parse);
        return ResEither.data(result);
    }
    catch (error) {
        logger.error('Error querying medical history masters:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Queries medical history masters by category
export async function queryMedHistoryMastersByCategory(category: MedicalHistoryCategory): Promise<ResEither<AppError, MedHistoryMasterListItem[]>> {
    try {
        const req: QueryMedHistoryReq = {
            categories: [category.value],
            isActive: true,
            pageNumber: 0,
            pageSize: 10000, // TODO: (Fix) Page number limit has to be removed
            sortCriteria: [],
        };
        const parsedReq = QueryMedHistoryReqSchema.parse(req);
        const response = await api.client.post(queryMedHistoryMastersEndpoint(), parsedReq);
        const result = PagedRes.fromJson(response.data, MedHistoryMasterListItemSchema.parse);
        return ResEither.data(result.content);
    }
    catch (error) {
        logger.error('Error querying medical history masters:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


// Retrieves details for a specific medical history master
export async function getMedHistoryMasterDetails(medHistoryMasterId: string): Promise<ResEither<AppError, MedHistoryMasterDetails>> {
    try {
        const response = await api.client.get(getMedHistoryMasterDetailsEndpoint(medHistoryMasterId));
        const details = MedHistoryMasterDetailsSchema.parse(response.data);
        return ResEither.data(details);
    }
    catch (error) {
        logger.error('Error fetching medical history master details:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Retrieves the maximum display order for a category
export async function getMaxDisplayOrder(category: MedicalHistoryCategory): Promise<ResEither<AppError, number>> {
    try {
        const response = await api.client.get(getMaxDisplayOrderEndpoint(category.value));
        const maxOrder = Number(response.data);
        return ResEither.data(maxOrder);
    }
    catch (error) {
        logger.error('Error fetching max display order:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
