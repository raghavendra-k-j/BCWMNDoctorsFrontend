import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { DoctorUnavailabilityNew } from "../models/doctor-unavailability-new";
import { QueryDoctorUnavailabilityNewReq, QueryDoctorUnavailabilityNewRes } from "../models/query-doctor-unavailability-new-models";
import { UpsertDoctorUnavailabilityNewReq } from "../models/upsert-doctor-unavailability-new-models";
import { PageInfo } from "@/domain/common/models/page-info";
import { StaffActor } from "@/domain/common/models/staff-actor";
import { TimeValue } from "@/domain/common/models/time-value";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { logger } from "@/core/utils/logger";
import { queryDoctorUnavailabilitiesEndpoint, upsertDoctorUnavailabilityEndpoint } from "@/features/shared/endpoints/staff-mgmt";
// DUMMY DATA AND SERVICES - TO BE REPLACED WITH ACTUAL API CALLS



let nextId = 4;

export async function queryDoctorUnavailabilitiesNew(
    req: { doctorId: string } & QueryDoctorUnavailabilityNewReq
): Promise<ResEither<AppError, QueryDoctorUnavailabilityNewRes>> {
    try {
        const response = await api.client.get(queryDoctorUnavailabilitiesEndpoint(req.doctorId));

        const res = QueryDoctorUnavailabilityNewRes.fromJson({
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
        const apiError = AppError.fromAny(error);
        return ResEither.error(apiError);
    }
}

export async function getDoctorUnavailabilityNewById(
    doctorId: string,
    batchId: number
): Promise<ResEither<AppError, DoctorUnavailabilityNew>> {
    try {
        const response = await api.client.get(`/dev/api/doctor/nonworkingdays/${doctorId}/${batchId}`);
        // Backend returns an array -> first element contains the details
        const item = response.data?.[0];
        if (!item) {
            return ResEither.error(new AppError({ message: "Not Found", description: "Doctor unavailability not found", code: "404" }));
        }
        return ResEither.data(DoctorUnavailabilityNew.fromJson(item));
    } catch (error) {
        return ResEither.error(AppError.fromAny(error));
    }
}

export async function updateDoctorUnavailabilityNew(
    doctorId: string,
    batchId: number,
    req: UpsertDoctorUnavailabilityNewReq
): Promise<ResEither<AppError, void>> {
    try {
        await api.client.post(`/dev/api/doctor/nonworkingdays/${doctorId}/${batchId}/update`, req);
        return ResEither.data(null as any);
    }
    catch (error) {
        logger.error("Error updating doctor availability:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function upsertDoctorUnavailabilityNew(
    req: UpsertDoctorUnavailabilityNewReq
): Promise<ResEither<AppError, void>> {
    try {
        const response = await api.client.post(upsertDoctorUnavailabilityEndpoint, req);
        return ResEither.data(null as any);
    }
    catch (error) {
        logger.error("Error saving doctor availability:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }

}

export async function deleteDoctorUnavailabilityNew(
    doctorId: string,
    batchId: number
): Promise<ResEither<AppError, void>> {
    try {
        await api.client.post(
            `/dev/api/doctor/nonworkingdays/${doctorId}/${batchId}/cancel`
        );

        return ResEither.data(null as any);
    } catch (error) {
        return ResEither.error(AppError.fromAny(error));
    }
}
