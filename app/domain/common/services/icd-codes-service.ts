import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { getIcdCodeByIcdCodeEndpoint, getIcdCodeByIcdCodeIdEndpoint, queryIcdCodesEndpoint } from "@/features/shared/endpoints/icd-codes";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import {
    getDefaultIcdVersion,
    type IcdCode,
    IcdCodeSchema,
    type QueryIcdCodesReq,
    QueryIcdCodesReqSchema
} from "../models/icd-code-models";
import { PagedRes } from "../models/paged-res";

export async function queryIcdCodes(params: QueryIcdCodesReq): Promise<ResEither<AppError, PagedRes<IcdCode>>> {
    try {
        const req: QueryIcdCodesReq = QueryIcdCodesReqSchema.parse(params);
        const response = await api.client.get(queryIcdCodesEndpoint, { params: req });
        return ResEither.data(PagedRes.fromJson(response.data, (item) => IcdCodeSchema.parse(item)));
    } catch (error) {
        logger.error('Error searching ICD codes:', error);
        return ResEither.error(parseApiError(error));
    }
}

export async function getIcdCodeByIcdCodeId(icdCodeId: string): Promise<ResEither<AppError, IcdCode>> {
    try {
        const response = await api.client.get(getIcdCodeByIcdCodeIdEndpoint(icdCodeId));
        return ResEither.data(IcdCodeSchema.parse(response.data));
    } catch (error) {
        logger.error('Error fetching ICD code by ID:', error);
        return ResEither.error(parseApiError(error));
    }
}

export async function getIcdCodeByIcdCode(icdCode: string): Promise<ResEither<AppError, IcdCode>> {
    try {
        const response = await api.client.get(getIcdCodeByIcdCodeEndpoint(icdCode), { params: { icdVersion: getDefaultIcdVersion() } });
        return ResEither.data(IcdCodeSchema.parse(response.data));
    } catch (error) {
        logger.error('Error fetching ICD code by code:', error);
        return ResEither.error(parseApiError(error));
    }
}
