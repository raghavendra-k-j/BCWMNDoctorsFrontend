import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import { parseApiError } from "@/infra/api/api-error-utils";
import { api } from "@/infra/api/api";
import { getPatientOverviewEndpoint } from "./overview-endpoint";
import { PatientOverviewResponseSchema, type PatientOverviewResponse } from "./overview-model";
import { logger } from "@/core/utils/logger";

export class PatientOverviewService {
    static async getPatientOverview(patientId: string): Promise<ResEither<AppError, PatientOverviewResponse>> {
        try {
            const url = getPatientOverviewEndpoint(patientId);
            const response = await api.client.get(url);

            logger.info("Patient Overview API Response:", response.data);

            // Validate and parse the response using Zod schema
            const data = PatientOverviewResponseSchema.parse(response.data);

            logger.info("Patient Overview Zod Parsed Data:", data);

            return ResEither.data(data);
        } catch (e) {
            logger.error("Patient Overview Error:", e);
            return ResEither.error(parseApiError(e));
        }
    }
}
