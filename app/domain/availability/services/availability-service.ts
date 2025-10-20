import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { QueryFacilityUnavailabilityReq, QueryFacilityUnavailabilityRes } from "@/domain/availability/models/query-facility-unavailability-models";
import { sampleFacilityAvailabilities } from "@/fakedb/facility-unavailability";
import { PageInfo } from "@/domain/common/models/page-info";
import { FacilityUnavailability } from "@/domain/availability/models/facility-unavailability";
import { UpsertFacilityUnavailabilityReq } from "@/domain/availability/models/upsert-facility-unavailability-models";
import { QueryAvailabilityReq, QueryAvailabilityRes } from "@/domain/usermgmt/models/query-availability-models";
import { QueryNonWorkingDaysReq, QueryNonWorkingDaysRes, NonWorkingDayItem, type NonWorkingDayId } from "@/domain/usermgmt/models/non-working-day-models";
import { sampleUserAvailabilities } from "@/fakedb/user-availability";
import { sampleUserNonWorkingDays } from "@/fakedb/user-non-working-days";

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

// User Availability Services
export async function queryAvailability(req: QueryAvailabilityReq): Promise<ResEither<AppError, QueryAvailabilityRes>> {
    try {
        let data = [...sampleUserAvailabilities];

        // Filter by userId
        data = data.filter(item => item.userId === req.userId);

        // Filter by dayOfWeek if provided
        if (req.dayOfWeek) {
            data = data.filter(item => item.dayOfWeek === req.dayOfWeek);
        }

        // Filter by isActive if provided
        if (req.isActive !== null) {
            data = data.filter(item => item.isActive === req.isActive);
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

        const res = new QueryAvailabilityRes({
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

// User Non-Working Days Services
export async function queryNonWorkingDays(req: QueryNonWorkingDaysReq): Promise<ResEither<AppError, QueryNonWorkingDaysRes>> {
    try {
        let data = [...sampleUserNonWorkingDays];

        // Filter by userId (null for clinic-wide holidays)
        if (req.userId !== null) {
            data = data.filter(item => item.userId === req.userId);
        }

        // Filter by type if provided
        if (req.type) {
            data = data.filter(item => item.type === req.type);
        }

        // Filter by date range if provided
        if (req.fromDate) {
            const fromDate = req.fromDate;
            data = data.filter(item => item.date >= fromDate);
        }
        if (req.toDate) {
            const toDate = req.toDate;
            data = data.filter(item => item.date <= toDate);
        }

        // Sort by date descending (most recent first)
        data.sort((a, b) => b.date.getTime() - a.date.getTime());

        const totalItems = data.length;
        const startIndex = (req.page - 1) * req.pageSize;
        const endIndex = Math.min(startIndex + req.pageSize, totalItems);
        const items = data.slice(startIndex, endIndex);

        const pageInfo = new PageInfo({
            totalItems,
            pageSize: req.pageSize,
            currentPage: req.page
        });

        const res = new QueryNonWorkingDaysRes({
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

export async function getUserNonWorkingDayById(id: NonWorkingDayId): Promise<ResEither<AppError, NonWorkingDayItem>> {
    try {
        const item = sampleUserNonWorkingDays.find(item => item.id === id);
        if (!item) {
            throw new AppError({
                message: "Unavailability not found",
                description: `No unavailability found with id ${id}`
            });
        }
        return ResEither.data(item);
    }
    catch (error) {
        const apiError = AppError.fromAny(error);
        return ResEither.error(apiError);
    }
}

export async function upsertUserNonWorkingDay(req: { id: NonWorkingDayId | null; userId: any; date: Date; type: any; recurrenceType: any; description: string }): Promise<ResEither<AppError, NonWorkingDayId>> {
    try {
        // For fake implementation, just return the id or generate a new one
        const id = req.id ?? (Math.max(...sampleUserNonWorkingDays.map(item => item.id as number)) + 1) as NonWorkingDayId;
        return ResEither.data(id);
    }
    catch (error) {
        const apiError = AppError.fromAny(error);
        return ResEither.error(apiError);
    }
}
