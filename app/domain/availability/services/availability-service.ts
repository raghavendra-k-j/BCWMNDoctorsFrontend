import { facilityConfig } from "@/core/config/facility-config";
import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { UpsertFacilityUnavailabilityReq } from "@/domain/availability/models/facility-holiday-upsert";
import { FacilityUnavailability } from "@/domain/availability/models/facility-unavailability";
import { QueryFacilityUnavailabilityReq, QueryFacilityUnavailabilityRes } from "@/domain/availability/models/query-facility-unavailability-models";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";


export async function queryFacilityUnavailabilities(
    req: QueryFacilityUnavailabilityReq
): Promise<ResEither<AppError, QueryFacilityUnavailabilityRes>> {
    try {
        const facilityId = facilityConfig.facilityId;

        const { data } = await api.client.get(`/dev/api/facilityholiday/${facilityId}`, {
            params: req.toJson()
        });

        const res = QueryFacilityUnavailabilityRes.fromJson({
            items: data,
            pageInfo: {
                totalItems: data.length,
                pageSize: req.pageSize,
                currentPage: req.page
            }
        });

        return ResEither.data(res);
    }
    catch (error) {
        return ResEither.error(parseApiError(error));
    }
}


export async function getFacilityUnavailabilityById(transId: number): Promise<ResEither<AppError, FacilityUnavailability>> {
    try {
        const facilityId = facilityConfig.facilityId;
        const { data } = await api.client.get(`/dev/api/facilityholiday/${facilityId}/${transId}`);

        // Backend returns an array → first element contains the details
        const item = data?.[0];

        if (!item) {
            return ResEither.error(new AppError({ message: "Not Found", description: "Facility unavailability not found", code: "404" }));
        }
        return ResEither.data(FacilityUnavailability.fromJson(item));
    }
    catch (error) {
        const apiError = parseApiError(error);
        return ResEither.error(apiError);
    }
}

export async function upsertFacilityUnavailability(
    req: UpsertFacilityUnavailabilityReq
): Promise<ResEither<AppError, number>> {
    try {
        const response = await api.client.post("/dev/api/facilityholiday", req.toJson());

        // Backend returns an array → first element contains holidayId
        const createdHolidayId = response.data?.[0]?.holidayId;

        return ResEither.data(createdHolidayId);
    }
    catch (error) {
        const apiError = parseApiError(error);
        return ResEither.error(apiError);
    }
}

export async function updateFacilityUnavailability(
    facilityId: number,
    transId: number,
    req: UpsertFacilityUnavailabilityReq
): Promise<ResEither<AppError, void>> {
    try {
        await api.client.post(`/dev/api/facilityholiday/${facilityId}/${transId}/update`, req.toJson());
        return ResEither.data(null as any);
    }
    catch (error) {
        const apiError = parseApiError(error);
        return ResEither.error(apiError);
    }
}

export async function deleteFacilityUnavailability(
    transId: number
): Promise<ResEither<AppError, void>> {
    try {
        const facilityId = facilityConfig.facilityId;
        const branchId = facilityConfig.branchId;

        await api.client.post(
            `/dev/api/facilityholiday/${facilityId}/${transId}/cancel`
        );

        return ResEither.data(null as any);
    }
    catch (error) {
        const apiError = parseApiError(error);
        return ResEither.error(apiError);
    }
}