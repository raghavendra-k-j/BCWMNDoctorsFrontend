import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { PagedRes } from "../models/paged-res";
import { type QueryIcdCodesReq, type IcdCodeListItem } from "../models/icd-code-models";
import { queryIcdCodesEndpoint } from "@/features/shared/endpoints/icd-codes";

export async function queryIcdCodes(req: QueryIcdCodesReq): Promise<ResEither<AppError, PagedRes<IcdCodeListItem>>> {
    try {
        const response = await api.client.post(queryIcdCodesEndpoint, req);
        return ResEither.data(PagedRes.fromJson(response.data, (item) => item as unknown as IcdCodeListItem));
    } catch (error) {
        logger.error('Error searching ICD codes:', error);
        return ResEither.error(parseApiError(error));
    }
}
