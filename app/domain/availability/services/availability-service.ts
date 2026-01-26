import { facilityConfig } from "@/core/config/facility-config";
import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { UpsertFacilityUnavailabilityReq } from "@/domain/availability/models/facility-holiday-upsert";
import { FacilityUnavailability } from "@/domain/availability/models/facility-unavailability";
import { QueryFacilityUnavailabilityReq, QueryFacilityUnavailabilityRes } from "@/domain/availability/models/query-facility-unavailability-models";
import { QueryWorkingScheduleTemplatesReq, QueryWorkingScheduleTemplatesRes, WorkingScheduleTemplateWithWindows } from "@/domain/availability/models/query-working-schedule-templates-models";
import { UpsertWorkingScheduleTemplateReq } from "@/domain/availability/models/upsert-working-schedule-templates-models";
import { PageInfo } from "@/domain/common/models/page-info";
import { NonWorkingDayItem, QueryNonWorkingDaysRes, type NonWorkingDayId, type QueryNonWorkingDaysReq } from "@/domain/usermgmt/models/non-working-day-models";
import { sampleFacilityAvailabilities } from "@/fakedb/facility-unavailability";
import { sampleUserNonWorkingDays } from "@/fakedb/user-non-working-days";
import { sampleWorkingScheduleTemplates, sampleWorkingScheduleWindows } from "@/fakedb/working-schedule-templates";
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
        const apiError = parseApiError(error);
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
        const apiError = parseApiError(error);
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
        const apiError = parseApiError(error);
        return ResEither.error(apiError);
    }
}

// Working Schedule Templates Services
export async function queryWorkingScheduleTemplates(req: QueryWorkingScheduleTemplatesReq): Promise<ResEither<AppError, QueryWorkingScheduleTemplatesRes>> {
    try {
        let data = [...sampleWorkingScheduleTemplates];

        if (req.searchQuery) {
            const query = req.searchQuery.toLowerCase();
            data = data.filter(item => item.name.toLowerCase().includes(query));
        }

        const totalItems = data.length;
        const startIndex = (req.page - 1) * req.pageSize;
        const endIndex = Math.min(startIndex + req.pageSize, totalItems);
        const templates = data.slice(startIndex, endIndex);

        const items: WorkingScheduleTemplateWithWindows[] = templates.map(template => {
            const windows = sampleWorkingScheduleWindows.filter(window => window.templateId === template.id);
            return new WorkingScheduleTemplateWithWindows({ template, windows });
        });

        const pageInfo = new PageInfo({
            totalItems,
            pageSize: req.pageSize,
            currentPage: req.page
        });

        const res = new QueryWorkingScheduleTemplatesRes({
            items,
            pageInfo
        });

        return ResEither.data(res);
    }
    catch (error) {
        const apiError = parseApiError(error);
        return ResEither.error(apiError);
    }
}

export async function getWorkingScheduleTemplateById(id: number): Promise<ResEither<AppError, WorkingScheduleTemplateWithWindows>> {
    try {
        const template = sampleWorkingScheduleTemplates.find(item => item.id === id);
        if (!template) {
            return ResEither.error(new AppError({ message: "Not Found", description: "Working schedule template not found", code: "404" }));
        }
        const windows = sampleWorkingScheduleWindows.filter(window => window.templateId === id);
        const item = new WorkingScheduleTemplateWithWindows({ template, windows });
        return ResEither.data(item);
    }
    catch (error) {
        const apiError = parseApiError(error);
        return ResEither.error(apiError);
    }
}

export async function upsertWorkingScheduleTemplate(req: UpsertWorkingScheduleTemplateReq): Promise<ResEither<AppError, number>> {
    try {
        // For fake implementation, just return the id or generate a new one
        const id = req.id ?? Math.max(...sampleWorkingScheduleTemplates.map(item => item.id)) + 1;
        return ResEither.data(id);
    }
    catch (error) {
        const apiError = parseApiError(error);
        return ResEither.error(apiError);
    }
}