import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { DoctorUnavailabilityNew } from "../models/doctor-unavailability-new";
import { QueryDoctorUnavailabilityNewReq, QueryDoctorUnavailabilityNewRes } from "../models/query-doctor-unavailability-new-models";
import { UpsertDoctorUnavailabilityNewReq } from "../models/upsert-doctor-unavailability-new-models";
import { PageInfo } from "@/domain/common/models/page-info";
import { StaffActor } from "@/domain/common/models/staff-actor";
import { TimeValue } from "@/domain/common/models/time-value";

// DUMMY DATA AND SERVICES - TO BE REPLACED WITH ACTUAL API CALLS

let dummyData: DoctorUnavailabilityNew[] = [
    new DoctorUnavailabilityNew({
        id: 1,
        userId: 1,
        reason: "Medical Conference",
        startDate: new Date(2025, 10, 15),
        endDate: new Date(2025, 10, 17),
        isFullDate: true,
        startTime: null,
        endTime: null,
        notes: "Attending cardiology conference in Mumbai",
        creator: new StaffActor({ id: 1, email: "admin@example.com", firstName: "Admin", lastName: "User" }),
        createdAt: new Date(2025, 10, 1),
    }),
    new DoctorUnavailabilityNew({
        id: 2,
        userId: 1,
        reason: "Personal Leave",
        startDate: new Date(2025, 10, 20),
        endDate: new Date(2025, 10, 20),
        isFullDate: false,
        startTime: TimeValue.from24Format("14:00"),
        endTime: TimeValue.from24Format("17:00"),
        notes: "Afternoon off for family event",
        creator: new StaffActor({ id: 1, email: "admin@example.com", firstName: "Admin", lastName: "User" }),
        createdAt: new Date(2025, 10, 5),
    }),
    new DoctorUnavailabilityNew({
        id: 3,
        userId: 1,
        reason: "Surgery Duty",
        startDate: new Date(2025, 10, 25),
        endDate: new Date(2025, 10, 25),
        isFullDate: false,
        startTime: TimeValue.from24Format("09:00"),
        endTime: TimeValue.from24Format("12:00"),
        notes: "Emergency surgery scheduled",
        creator: new StaffActor({ id: 1, email: "admin@example.com", firstName: "Admin", lastName: "User" }),
        createdAt: new Date(2025, 10, 10),
    }),
];

let nextId = 4;

export async function queryDoctorUnavailabilitiesNew(
    req: QueryDoctorUnavailabilityNewReq
): Promise<ResEither<AppError, QueryDoctorUnavailabilityNewRes>> {
    try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));

        // Filter by userId
        let filtered = dummyData.filter(item => item.userId === req.userId);

        // Filter by search query
        if (req.searchQuery) {
            const query = req.searchQuery.toLowerCase();
            filtered = filtered.filter(item =>
                item.reason.toLowerCase().includes(query) ||
                (item.notes && item.notes.toLowerCase().includes(query))
            );
        }

        // Sort by startDate descending
        filtered.sort((a, b) => b.startDate.getTime() - a.startDate.getTime());

        // Pagination
        const totalItems = filtered.length;
        const start = (req.page - 1) * req.pageSize;
        const end = start + req.pageSize;
        const items = filtered.slice(start, end);

        const pageInfo = new PageInfo({
            currentPage: req.page,
            pageSize: req.pageSize,
            totalItems: totalItems,
        });

        return ResEither.data(new QueryDoctorUnavailabilityNewRes({ items, pageInfo }));
    } catch (error) {
        return ResEither.error(AppError.fromAny(error));
    }
}

export async function getDoctorUnavailabilityNewById(
    id: number
): Promise<ResEither<AppError, DoctorUnavailabilityNew>> {
    try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 300));

        const item = dummyData.find(item => item.id === id);
        if (!item) {
            return ResEither.error(AppError.fromAny(new Error(`Doctor unavailability with id ${id} not found`)));
        }
        return ResEither.data(item);
    } catch (error) {
        return ResEither.error(AppError.fromAny(error));
    }
}

export async function upsertDoctorUnavailabilityNew(
    req: UpsertDoctorUnavailabilityNewReq
): Promise<ResEither<AppError, number>> {
    try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));

        if (req.id !== null) {
            // Update existing
            const index = dummyData.findIndex(item => item.id === req.id);
            if (index === -1) {
                return ResEither.error(AppError.fromAny(new Error(`Doctor unavailability with id ${req.id} not found`)));
            }
            dummyData[index] = new DoctorUnavailabilityNew({
                id: req.id,
                userId: req.userId,
                reason: req.reason,
                startDate: req.startDate,
                endDate: req.endDate,
                isFullDate: req.isFullDate,
                startTime: req.startTime,
                endTime: req.endTime,
                notes: req.notes,
                creator: dummyData[index].creator,
                createdAt: dummyData[index].createdAt,
            });
            return ResEither.data(req.id);
        } else {
            // Create new
            const newId = nextId++;
            const newItem = new DoctorUnavailabilityNew({
                id: newId,
                userId: req.userId,
                reason: req.reason,
                startDate: req.startDate,
                endDate: req.endDate,
                isFullDate: req.isFullDate,
                startTime: req.startTime,
                endTime: req.endTime,
                notes: req.notes,
                creator: new StaffActor({ id: 1, email: "admin@example.com", firstName: "Admin", lastName: "User" }),
                createdAt: new Date(),
            });
            dummyData.push(newItem);
            return ResEither.data(newId);
        }
    } catch (error) {
        return ResEither.error(AppError.fromAny(error));
    }
}

export async function deleteDoctorUnavailabilityNew(id: number): Promise<ResEither<AppError, void>> {
    try {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 300));

        const index = dummyData.findIndex(item => item.id === id);
        if (index === -1) {
            return ResEither.error(AppError.fromAny(new Error(`Doctor unavailability with id ${id} not found`)));
        }
        dummyData.splice(index, 1);
        return ResEither.data(undefined);
    } catch (error) {
        return ResEither.error(AppError.fromAny(error));
    }
}
