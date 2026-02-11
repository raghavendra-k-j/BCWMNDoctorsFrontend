import { AppError } from '@/core/error/app-error';
import { logger } from '@/core/utils/logger';
import { ResEither } from '@/core/utils/res-either';
import { PagedRes } from '@/domain/common/models/paged-res';
import { api } from '@/infra/api/api';
import { parseApiError } from '@/infra/api/api-error-utils';
import { MedicalRecordListItemSchema, MedicalRecordQueryReqSchema, type MedicalRecordListItem, type MedicalRecordQueryReq } from '../models/medical-records-query-models';

import { queryMedicalRecordsEndpoint } from '@/features/shared/endpoints/medical-records';

export async function queryMedicalRecords(req: MedicalRecordQueryReq): Promise<ResEither<AppError, PagedRes<MedicalRecordListItem>>> {
    try {
        const parsedReq = MedicalRecordQueryReqSchema.parse(req);
        const response = await api.client.post(queryMedicalRecordsEndpoint, parsedReq);
        const result = PagedRes.fromJson(response.data, MedicalRecordListItemSchema.parse);
        return ResEither.data(result);
    }
    catch (error) {
        logger.error('Error querying medical records:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
