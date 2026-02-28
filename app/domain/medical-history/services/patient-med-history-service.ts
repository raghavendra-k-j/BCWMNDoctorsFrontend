import { AppError } from '@/core/error/app-error';
import { logger } from '@/core/utils/logger';
import { ResEither } from '@/core/utils/res-either';
import { batchUpsertPatientMedHistoryEndpoint, patientVisitCategorySummaryEndpoint, queryPatientMedHistoryEndpoint } from '@/features/shared/endpoints/med-history-endpoints';
import { api } from '@/infra/api/api';
import { parseApiError } from '@/infra/api/api-error-utils';
import {
    type PatientMedHistoryRes,
    PatientMedHistoryResSchema,
    type QueryPatientMedHistoryReq,
    QueryPatientMedHistoryReqSchema,
    type VisitCategoryMedHistorySummary,
    VisitCategoryMedHistorySummarySchema
} from '../models/patient-med-history';
import { type PatientMedHistoryUpsertReq, PatientMedHistoryUpsertReqSchema } from '../models/patient-med-history-upsert';
import { type MedicalHistoryUpsertPolicy, MedicalHistoryUpsertPolicySchema } from '../models/med-history-upsert-policy';

// Batch upserts patient medical history records across multiple categories
// Returns updated records for all categories involved in the request
export async function batchUpsertPatientMedHistory(reqs: PatientMedHistoryUpsertReq[]): Promise<ResEither<AppError, PatientMedHistoryRes[]>> {
    try {
        const parsedReqs = reqs.map(req => PatientMedHistoryUpsertReqSchema.parse(req));
        const response = await api.client.post(batchUpsertPatientMedHistoryEndpoint(), parsedReqs);
        const results = response.data.map((item: unknown) => PatientMedHistoryResSchema.parse(item));
        return ResEither.data(results);
    }
    catch (error) {
        logger.error('Error batch upserting patient medical history:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Queries patient medical history by category and context
export async function queryPatientMedHistory(req: QueryPatientMedHistoryReq): Promise<ResEither<AppError, PatientMedHistoryRes>> {
    try {
        const parsedReq = QueryPatientMedHistoryReqSchema.parse(req);
        const response = await api.client.post(queryPatientMedHistoryEndpoint(), parsedReq);
        const result = PatientMedHistoryResSchema.parse(response.data);
        return ResEither.data(result);
    }
    catch (error) {
        logger.error('Error querying patient medical history:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Queries patient medical history summary grouped by visit
export async function queryVisitCategoryMedHistorySummary({
    patientId,
    visitCategory,
    medHistoryCategory,
    excludeVisitId
}: {
    patientId: string,
    visitCategory: string,
    medHistoryCategory: string,
    excludeVisitId?: string
}): Promise<ResEither<AppError, VisitCategoryMedHistorySummary[]>> {
    try {
        const response = await api.client.get(patientVisitCategorySummaryEndpoint(patientId, visitCategory, medHistoryCategory, excludeVisitId));
        const results = response.data.map((item: unknown) => VisitCategoryMedHistorySummarySchema.parse(item));
        return ResEither.data(results);
    }
    catch (error) {
        logger.error('Error querying patient medical history visit summary:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Get upsert policy for medical history fields
export function getMedicalHistoryUpsertPolicy(): MedicalHistoryUpsertPolicy {
    return MedicalHistoryUpsertPolicySchema.parse({
        textValueMaxLength: 500,
        sinceMaxLength: 255,
        notesMaxLength: 500,
        planOfManagementMaxLength: 500,
    });
}