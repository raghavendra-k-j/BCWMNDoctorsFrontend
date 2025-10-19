import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { QueryFacilityUnavailabilityReq, QueryFacilityUnavailabilityRes } from "@/domain/availability/models/query-facility-unavailability-models";
import { sampleFacilityAvailabilities } from "@/fakedb/facility-unavailability";
import { PageInfo } from "@/domain/common/models/page-info";
import { FacilityUnavailability } from "@/domain/availability/models/facility-unavailability";
import { UpsertFacilityUnavailabilityReq } from "@/domain/availability/models/upsert-facility-unavailability-models";

export async function queryFacilityUnavailabilities(req: QueryFacilityUnavailabilityReq): Promise<ResEither<AppError, QueryFacilityUnavailabilityRes>> {
    try {
        let data = [...sampleFacilityAvailabilities];

        if (req.searchQuery) {
            const query = req.searchQuery.toLowerCase();
            data = data.filter(item => item.reason.toLowerCase().includes(query));
        }

        const totalItems = data.length;
        const startIndex = (req.page - 1) * req.pageSize;
        const endIndex = Math.min(startIndex + req.pageSize, totalItems);
        const items = data.slice(startIndex, endIndex);

        const pageInfo = new PageInfo({
            totalItems,
            pageSize: req.pageSize,
            currentPage: req.page
        });

        const res = new QueryFacilityUnavailabilityRes({
            items,
            pageInfo
        });

        return ResEither.data(res);
    }
    catch (error) {
        const apiError = AppError.fromAny(error);
        return ResEither.error(apiError);
    }
}

export async function getFacilityUnavailabilityById(id: number): Promise<ResEither<AppError, FacilityUnavailability>> {
    try {
        const item = sampleFacilityAvailabilities.find(item => item.id === id);
        if (!item) {
            return ResEither.error(new AppError({ message: "Not Found", description: "Facility unavailability not found", code: "404" }));
        }
        return ResEither.data(item);
    }
    catch (error) {
        const apiError = AppError.fromAny(error);
        return ResEither.error(apiError);
    }
}

export async function upsertFacilityUnavailability(req: UpsertFacilityUnavailabilityReq): Promise<ResEither<AppError, number>> {
    try {
        // For fake implementation, just return the id or generate a new one
        const id = req.id ?? Math.max(...sampleFacilityAvailabilities.map(item => item.id)) + 1;
        return ResEither.data(id);
    }
    catch (error) {
        const apiError = AppError.fromAny(error);
        return ResEither.error(apiError);
    }
}

