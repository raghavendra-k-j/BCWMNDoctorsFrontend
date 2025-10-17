import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import type { UserId } from "@/domain/common/types/user-id";
import { PageInfo } from "@/domain/common/models/page-info";
import {
    AvailabilityItem,
    type AvailabilityId,
    DayOfWeek,
    type BreakSlot,
} from "../models/availability-models";
import {
    QueryAvailabilityReq,
    QueryAvailabilityRes,
} from "../models/query-availability-models";
import {
    CreateAvailabilityReq,
    UpdateAvailabilityReq,
    DeleteAvailabilityReq,
} from "../models/upsert-availability-models";
import {
    NonWorkingDayItem,
    type NonWorkingDayId,
    NonWorkingDayType,
    RecurrenceType,
} from "../models/non-working-day-models";
import {
    QueryNonWorkingDaysReq,
    QueryNonWorkingDaysRes,
    CreateNonWorkingDayReq,
    UpdateNonWorkingDayReq,
    DeleteNonWorkingDayReq,
} from "../models/non-working-day-models";

// In-memory storage for mock data
let availabilityStorage: AvailabilityItem[] = [
    new AvailabilityItem({
        id: 1 as AvailabilityId,
        userId: 1 as UserId,
        dayOfWeek: DayOfWeek.MONDAY,
        startTime: "09:00:00",
        endTime: "17:00:00",
        slotDuration: 20,
        breakSlots: [
            { start: "11:00", end: "11:20" },
            { start: "14:00", end: "14:15" },
        ],
        isRecurring: true,
        effectiveFrom: new Date("2025-10-01"),
        effectiveTo: new Date("2025-12-31"),
        isActive: true,
        createdBy: 1 as UserId,
        createdAt: new Date("2025-10-01T10:30:00"),
        updatedBy: 1 as UserId,
        updatedAt: new Date("2025-10-02T11:45:00"),
    }),
    new AvailabilityItem({
        id: 2 as AvailabilityId,
        userId: 1 as UserId,
        dayOfWeek: DayOfWeek.TUESDAY,
        startTime: "08:30:00",
        endTime: "16:30:00",
        slotDuration: 15,
        breakSlots: [
            { start: "10:30", end: "10:45" },
            { start: "13:00", end: "13:30" },
            { start: "15:30", end: "15:45" },
        ],
        isRecurring: true,
        effectiveFrom: new Date("2025-09-15"),
        effectiveTo: new Date("2025-11-30"),
        isActive: true,
        createdBy: 1 as UserId,
        createdAt: new Date("2025-09-15T09:00:00"),
        updatedBy: null,
        updatedAt: null,
    }),
    new AvailabilityItem({
        id: 3 as AvailabilityId,
        userId: 1 as UserId,
        dayOfWeek: DayOfWeek.WEDNESDAY,
        startTime: "10:00:00",
        endTime: "18:00:00",
        slotDuration: 30,
        breakSlots: [
            { start: "12:00", end: "12:30" },
            { start: "15:00", end: "15:15" },
        ],
        isRecurring: true,
        effectiveFrom: new Date("2025-10-01"),
        effectiveTo: new Date("2025-12-31"),
        isActive: true,
        createdBy: 1 as UserId,
        createdAt: new Date("2025-10-01T10:30:00"),
        updatedBy: null,
        updatedAt: null,
    }),
    new AvailabilityItem({
        id: 4 as AvailabilityId,
        userId: 1 as UserId,
        dayOfWeek: DayOfWeek.THURSDAY,
        startTime: "07:00:00",
        endTime: "15:00:00",
        slotDuration: 20,
        breakSlots: [
            { start: "09:30", end: "09:45" },
            { start: "12:00", end: "12:15" },
        ],
        isRecurring: true,
        effectiveFrom: new Date("2025-08-01"),
        effectiveTo: new Date("2025-10-31"),
        isActive: true,
        createdBy: 1 as UserId,
        createdAt: new Date("2025-08-01T08:00:00"),
        updatedBy: 1 as UserId,
        updatedAt: new Date("2025-09-20T14:20:00"),
    }),
    new AvailabilityItem({
        id: 5 as AvailabilityId,
        userId: 1 as UserId,
        dayOfWeek: DayOfWeek.FRIDAY,
        startTime: "09:30:00",
        endTime: "17:30:00",
        slotDuration: 25,
        breakSlots: [
            { start: "11:30", end: "11:45" },
            { start: "14:30", end: "14:45" },
            { start: "16:30", end: "16:45" },
        ],
        isRecurring: true,
        effectiveFrom: new Date("2025-10-01"),
        effectiveTo: new Date("2025-12-31"),
        isActive: true,
        createdBy: 1 as UserId,
        createdAt: new Date("2025-10-01T10:30:00"),
        updatedBy: null,
        updatedAt: null,
    }),
    new AvailabilityItem({
        id: 6 as AvailabilityId,
        userId: 1 as UserId,
        dayOfWeek: DayOfWeek.SATURDAY,
        startTime: "08:00:00",
        endTime: "14:00:00",
        slotDuration: 45,
        breakSlots: [
            { start: "10:00", end: "10:15" },
            { start: "12:30", end: "12:45" },
        ],
        isRecurring: false,
        effectiveFrom: new Date("2025-10-05"),
        effectiveTo: new Date("2025-10-26"),
        isActive: true,
        createdBy: 1 as UserId,
        createdAt: new Date("2025-10-01T10:30:00"),
        updatedBy: 1 as UserId,
        updatedAt: new Date("2025-10-03T16:45:00"),
    }),
    new AvailabilityItem({
        id: 7 as AvailabilityId,
        userId: 1 as UserId,
        dayOfWeek: DayOfWeek.SUNDAY,
        startTime: "14:00:00",
        endTime: "20:00:00",
        slotDuration: 30,
        breakSlots: [
            { start: "16:00", end: "16:30" },
            { start: "18:30", end: "18:45" },
        ],
        isRecurring: false,
        effectiveFrom: new Date("2025-11-01"),
        effectiveTo: new Date("2025-11-30"),
        isActive: false,
        createdBy: 1 as UserId,
        createdAt: new Date("2025-10-15T11:20:00"),
        updatedBy: 1 as UserId,
        updatedAt: new Date("2025-10-20T09:15:00"),
    }),
];

let nonWorkingDayStorage: NonWorkingDayItem[] = [
    new NonWorkingDayItem({
        id: 1 as NonWorkingDayId,
        userId: null,
        date: new Date("2025-10-02"),
        type: NonWorkingDayType.HOLIDAY,
        recurrenceType: RecurrenceType.YEARLY,
        description: "Gandhi Jayanti - National Holiday",
        createdBy: 1 as UserId,
        createdAt: new Date("2025-10-01T10:30:00"),
        updatedBy: 1 as UserId,
        updatedAt: new Date("2025-10-02T11:45:00"),
    }),
    new NonWorkingDayItem({
        id: 2 as NonWorkingDayId,
        userId: 1 as UserId,
        date: new Date("2025-10-15"),
        type: NonWorkingDayType.LEAVE,
        recurrenceType: RecurrenceType.NONE,
        description: "Personal Medical Leave",
        createdBy: 1 as UserId,
        createdAt: new Date("2025-10-01T10:30:00"),
        updatedBy: null,
        updatedAt: null,
    }),
    new NonWorkingDayItem({
        id: 3 as NonWorkingDayId,
        userId: null,
        date: new Date("2025-12-25"),
        type: NonWorkingDayType.HOLIDAY,
        recurrenceType: RecurrenceType.YEARLY,
        description: "Christmas - National Holiday",
        createdBy: 1 as UserId,
        createdAt: new Date("2025-09-01T10:00:00"),
        updatedBy: null,
        updatedAt: null,
    }),
];

let nextAvailabilityId = 8;
let nextNonWorkingDayId = 4;

// Availability CRUD operations
export async function queryAvailability(
    req: QueryAvailabilityReq
): Promise<ResEither<AppError, QueryAvailabilityRes>> {
    try {
        await new Promise((resolve) => setTimeout(resolve, 800));

        let filteredItems = availabilityStorage.filter((item) => item.userId === req.userId);

        if (req.dayOfWeek !== null) {
            filteredItems = filteredItems.filter((item) => item.dayOfWeek === req.dayOfWeek);
        }

        if (req.isActive !== null) {
            filteredItems = filteredItems.filter((item) => item.isActive === req.isActive);
        }

        const totalItems = filteredItems.length;
        const startIndex = (req.page - 1) * req.pageSize;
        const endIndex = startIndex + req.pageSize;
        const items = filteredItems.slice(startIndex, endIndex);

        const pageInfo = new PageInfo({
            totalItems,
            pageSize: req.pageSize,
            currentPage: req.page,
        });

        const result = new QueryAvailabilityRes({
            items,
            pageInfo,
        });

        return ResEither.data(result);
    } catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function createAvailability(
    req: CreateAvailabilityReq
): Promise<ResEither<AppError, AvailabilityId>> {
    try {
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const newId = nextAvailabilityId++ as AvailabilityId;
        const now = new Date();

        const newItem = new AvailabilityItem({
            id: newId,
            userId: req.userId,
            dayOfWeek: req.dayOfWeek,
            startTime: req.startTime,
            endTime: req.endTime,
            slotDuration: req.slotDuration,
            breakSlots: req.breakSlots,
            isRecurring: req.isRecurring,
            effectiveFrom: new Date(req.effectiveFrom),
            effectiveTo: req.effectiveTo ? new Date(req.effectiveTo) : null,
            isActive: true,
            createdBy: req.userId,
            createdAt: now,
            updatedBy: null,
            updatedAt: null,
        });

        availabilityStorage.push(newItem);

        return ResEither.data(newId);
    } catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function updateAvailability(
    req: UpdateAvailabilityReq
): Promise<ResEither<AppError, void>> {
    try {
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const index = availabilityStorage.findIndex((item) => item.id === req.id);

        if (index === -1) {
            return ResEither.error(new AppError({ message: "Availability not found" }));
        }

        const existing = availabilityStorage[index];
        const now = new Date();

        const updated = new AvailabilityItem({
            id: req.id,
            userId: req.userId,
            dayOfWeek: req.dayOfWeek,
            startTime: req.startTime,
            endTime: req.endTime,
            slotDuration: req.slotDuration,
            breakSlots: req.breakSlots,
            isRecurring: req.isRecurring,
            effectiveFrom: new Date(req.effectiveFrom),
            effectiveTo: req.effectiveTo ? new Date(req.effectiveTo) : null,
            isActive: req.isActive,
            createdBy: existing.createdBy,
            createdAt: existing.createdAt,
            updatedBy: req.userId,
            updatedAt: now,
        });

        availabilityStorage[index] = updated;

        return ResEither.data(undefined);
    } catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function deleteAvailability(
    req: DeleteAvailabilityReq
): Promise<ResEither<AppError, void>> {
    try {
        await new Promise((resolve) => setTimeout(resolve, 500));

        const index = availabilityStorage.findIndex((item) => item.id === req.id);

        if (index === -1) {
            return ResEither.error(new AppError({ message: "Availability not found" }));
        }

        availabilityStorage.splice(index, 1);

        return ResEither.data(undefined);
    } catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

// Non-working days CRUD operations
export async function queryNonWorkingDays(
    req: QueryNonWorkingDaysReq
): Promise<ResEither<AppError, QueryNonWorkingDaysRes>> {
    try {
        await new Promise((resolve) => setTimeout(resolve, 800));

        let filteredItems = nonWorkingDayStorage;

        if (req.userId !== null) {
            filteredItems = filteredItems.filter(
                (item) => item.userId === req.userId || item.userId === null
            );
        }

        if (req.type !== null) {
            filteredItems = filteredItems.filter((item) => item.type === req.type);
        }

        if (req.fromDate !== null) {
            filteredItems = filteredItems.filter((item) => item.date >= req.fromDate!);
        }

        if (req.toDate !== null) {
            filteredItems = filteredItems.filter((item) => item.date <= req.toDate!);
        }

        const totalItems = filteredItems.length;
        const startIndex = (req.page - 1) * req.pageSize;
        const endIndex = startIndex + req.pageSize;
        const items = filteredItems.slice(startIndex, endIndex);

        const pageInfo = new PageInfo({
            totalItems,
            pageSize: req.pageSize,
            currentPage: req.page,
        });

        const result = new QueryNonWorkingDaysRes({
            items,
            pageInfo,
        });

        return ResEither.data(result);
    } catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function createNonWorkingDay(
    req: CreateNonWorkingDayReq
): Promise<ResEither<AppError, NonWorkingDayId>> {
    try {
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const newId = nextNonWorkingDayId++ as NonWorkingDayId;
        const now = new Date();

        const newItem = new NonWorkingDayItem({
            id: newId,
            userId: req.userId,
            date: new Date(req.date),
            type: req.type,
            recurrenceType: req.recurrenceType,
            description: req.description,
            createdBy: req.userId || (1 as UserId),
            createdAt: now,
            updatedBy: null,
            updatedAt: null,
        });

        nonWorkingDayStorage.push(newItem);

        return ResEither.data(newId);
    } catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function updateNonWorkingDay(
    req: UpdateNonWorkingDayReq
): Promise<ResEither<AppError, void>> {
    try {
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const index = nonWorkingDayStorage.findIndex((item) => item.id === req.id);

        if (index === -1) {
            return ResEither.error(new AppError({ message: "Non-working day not found" }));
        }

        const existing = nonWorkingDayStorage[index];
        const now = new Date();

        const updated = new NonWorkingDayItem({
            id: req.id,
            userId: req.userId,
            date: new Date(req.date),
            type: req.type,
            recurrenceType: req.recurrenceType,
            description: req.description,
            createdBy: existing.createdBy,
            createdAt: existing.createdAt,
            updatedBy: req.userId || (1 as UserId),
            updatedAt: now,
        });

        nonWorkingDayStorage[index] = updated;

        return ResEither.data(undefined);
    } catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function deleteNonWorkingDay(
    req: DeleteNonWorkingDayReq
): Promise<ResEither<AppError, void>> {
    try {
        await new Promise((resolve) => setTimeout(resolve, 500));

        const index = nonWorkingDayStorage.findIndex((item) => item.id === req.id);

        if (index === -1) {
            return ResEither.error(new AppError({ message: "Non-working day not found" }));
        }

        nonWorkingDayStorage.splice(index, 1);

        return ResEither.data(undefined);
    } catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}
