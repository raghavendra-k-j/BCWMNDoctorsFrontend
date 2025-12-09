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
import {queryDoctorUnavailabilitiesEndpoint, upsertDoctorUnavailabilityEndpoint } from "@/features/shared/endpoints/staff-mgmt";
// DUMMY DATA AND SERVICES - TO BE REPLACED WITH ACTUAL API CALLS



let nextId = 4;

export async function queryDoctorUnavailabilitiesNew(
    req:{ doctorId: string } & QueryDoctorUnavailabilityNewReq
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

// export async function getDoctorUnavailabilityNewById(
//     id: number
// ): Promise<ResEither<AppError, DoctorUnavailabilityNew>> {
//     try {
//         // Simulate API delay
//         await new Promise(resolve => setTimeout(resolve, 300));

//         const item = dummyData.find(item => item.id === id);
//         if (!item) {
//             return ResEither.error(AppError.fromAny(new Error(`Doctor unavailability with id ${id} not found`)));
//         }
//         return ResEither.data(item);
//     } catch (error) {
//         return ResEither.error(AppError.fromAny(error));
//     }
// }

export async function upsertDoctorUnavailabilityNew(
    req: UpsertDoctorUnavailabilityNewReq
): Promise<ResEither<AppError, void>> {
    try {
        const response = await api.client.post(upsertDoctorUnavailabilityEndpoint, req);
        return ResEither.data(undefined);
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
        
        return ResEither.data(undefined);
    } catch (error) {
        return ResEither.error(AppError.fromAny(error));
    }
}
