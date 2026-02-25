import { AppError } from '@/core/error/app-error';
import { logger } from '@/core/utils/logger';
import { ResEither } from '@/core/utils/res-either';
import { batchUpsertPatientMedHistoryEndpoint, patientMedHistoryVisitSummaryEndpoint, queryPatientMedHistoryEndpoint } from '@/features/shared/endpoints/med-history-endpoints';
import { api } from '@/infra/api/api';
import { parseApiError } from '@/infra/api/api-error-utils';
import {
    type PatientMedHistoryRes,
    PatientMedHistoryResSchema,
    type PatientMedHistorySummaryList,
    type PatientMedHistorySummaryListReq,
    PatientMedHistorySummaryListReqSchema,
    PatientMedHistorySummaryListSchema,
    type PatientMedHistoryUpsertReq,
    PatientMedHistoryUpsertReqSchema,
    type QueryPatientMedHistoryReq,
    QueryPatientMedHistoryReqSchema,
} from '../models/patient-med-history';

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
export async function queryPatientMedHistoryVisitSummary(req: PatientMedHistorySummaryListReq): Promise<ResEither<AppError, PatientMedHistorySummaryList[]>> {
    try {
        const parsedReq = PatientMedHistorySummaryListReqSchema.parse(req);
        const response = await api.client.post(patientMedHistoryVisitSummaryEndpoint(), parsedReq);
        const results = response.data.map((item: unknown) => PatientMedHistorySummaryListSchema.parse(item));
        return ResEither.data(results);
    }
    catch (error) {
        logger.error('Error querying patient medical history visit summary:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}