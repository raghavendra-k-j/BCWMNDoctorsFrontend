import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import { parseApiError } from "@/infra/api/api-error-utils";
import { api } from "@/infra/api/api";
import { DiagnosisSearchResponseSchema, type DiagnosisCondition } from "../../../api/models/gynac-models/diagnosis-search-schema";
import { getDiagnosisConditionsEndpoint } from "../../enpoints/gynac-endpoints";
import { logger } from "@/core/utils/logger";

export class DiagnosisService {
    static async searchConditions(applicable: string, type: string): Promise<ResEither<AppError, DiagnosisCondition[]>> {
        try {
            const url = getDiagnosisConditionsEndpoint(applicable, type);
            // The API likely returns all conditions, filtering happening client side or if server supports q param (not shown in user req)
            // User request implies fetching from this endpoint.
            const response = await api.client.get(url);

            const data = DiagnosisSearchResponseSchema.parse(response.data);
            return ResEither.data(data);
        } catch (e) {
            logger.error("Diagnosis search error", e);
            return ResEither.error(parseApiError(e));
        }
    }
}
