import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { QueryDoctorAvailabilityReq, QueryDoctorAvailabilityRes } from "@/domain/availability/models/query-doctor-availability-models";
import { UpsertDoctorAvailabilityReq } from "@/domain/availability/models/upsert-doctor-availability-models";
import { queryDoctorAvailabilitiesEndpoint, upsertDoctorAvailabilityEndpoint } from "@/features/shared/endpoints/staff-mgmt";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";

export async function queryDoctorAvailabilities(
    req: { doctorId: string } & QueryDoctorAvailabilityReq
): Promise<ResEither<AppError, QueryDoctorAvailabilityRes>> {
    try {
        //const response = await api.client.get('/dev/api/doctor/availability/' + req.doctorId);
        const response = await api.client.get(queryDoctorAvailabilitiesEndpoint(req.doctorId));
        const res = QueryDoctorAvailabilityRes.fromJson({
            items: response.data,
            pageInfo: {
                totalItems: response.data.length,
                pageSize: response.data.length,
                currentPage: 1
            }
        });

        return ResEither.data(res);
    } catch (error) {
        logger.error("Error querying doctor availabilities", error);
        const apiError = parseApiError(error);
        return ResEither.error(apiError);
    }
}



export async function upsertDoctorAvailability(
    req: UpsertDoctorAvailabilityReq
): Promise<ResEither<AppError, number>> {
    try {


        const response = await api.client.post(upsertDoctorAvailabilityEndpoint, req.toJson());

        //const id = response.data.id;

        return ResEither.data(response.data);
    }
    catch (error) {
        logger.error("Error saving doctor availability:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

