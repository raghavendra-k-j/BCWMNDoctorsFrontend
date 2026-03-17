import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import { parseApiError } from "@/infra/api/api-error-utils";
import { api } from "@/infra/api/api";
import { getPatientOverviewEndpoint } from "./overview-endpoint";
import { PatientOverviewResponseSchema, type PatientOverviewResponse } from "./overview-model";

export class PatientOverviewService {
    static async getPatientOverview(patientId: string): Promise<ResEither<AppError, PatientOverviewResponse>> {
        try {
            const url = getPatientOverviewEndpoint(patientId);
            const response = await api.client.get(url);
            
            console.log("Patient Overview API Response:", response.data);

            // Validate and parse the response using Zod schema
            const data = PatientOverviewResponseSchema.parse(response.data);
            
            console.log("Patient Overview Zod Parsed Data:", data);

            return ResEither.data(data);
        } catch (e) {
            console.error("Patient Overview Error:", e);
            return ResEither.error(parseApiError(e));
        }
    }
}
