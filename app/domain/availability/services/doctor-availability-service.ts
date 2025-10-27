import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { DoctorAvailability } from "@/domain/availability/models/doctor-availability";
import { QueryDoctorAvailabilityReq, QueryDoctorAvailabilityRes } from "@/domain/availability/models/query-doctor-availability-models";
import { UpsertDoctorAvailabilityReq } from "@/domain/availability/models/upsert-doctor-availability-models";
import { DoctorUnavailability } from "@/domain/availability/models/doctor-unavailability";
import { QueryDoctorUnavailabilityReq, QueryDoctorUnavailabilityRes } from "@/domain/availability/models/query-doctor-unavailability-models";
import { UpsertDoctorUnavailabilityReq } from "@/domain/availability/models/upsert-doctor-unavailability-models";
import { PageInfo } from "@/domain/common/models/page-info";
import { doctorAvailabilityJson } from "@/fakedb/doctor-availability";
import { doctorUnavailabilityJson } from "@/fakedb/doctor-unavailability";

export async function queryDoctorAvailabilities(req: QueryDoctorAvailabilityReq): Promise<ResEither<AppError, QueryDoctorAvailabilityRes>> {
    try {
        let data = [...doctorAvailabilityJson];

        if (req.searchQuery) {
            const query = req.searchQuery.toLowerCase();
            // For availability, search in daysOfWeek or perhaps other fields, but for simplicity, skip or search in effectiveFrom
            data = data.filter(item => item.effectiveFrom.includes(query) || item.effectiveTo.includes(query));
        }

        const totalItems = data.length;
        const startIndex = (req.page - 1) * req.pageSize;
        const endIndex = Math.min(startIndex + req.pageSize, totalItems);
        const items = data.slice(startIndex, endIndex).map(item => DoctorAvailability.fromJson(item));

        const pageInfo = new PageInfo({
            totalItems,
            pageSize: req.pageSize,
            currentPage: req.page
        });

        const jsonResponse = {
            items: items.map(item => ({
                id: item.id,
                daysOfWeek: item.daysOfWeek.map(d => d.value),
                startTime: { hours: item.startTime.hours, minutes: item.startTime.minutes },
                endTime: { hours: item.endTime.hours, minutes: item.endTime.minutes },
                slotDuration: item.slotDuration,
                breakSlots: item.breakSlots.map(b => ({
                    dayOfWeek: b.dayOfWeek.value,
                    slots: b.slots.map(s => ({
                        startTime: { hours: s.startTime.hours, minutes: s.startTime.minutes },
                        endTime: { hours: s.endTime.hours, minutes: s.endTime.minutes },
                        label: s.label
                    }))
                })),
                isRecurring: item.isRecurring,
                effectiveFrom: item.effectiveFrom.toISOString().split('T')[0],
                effectiveTo: item.effectiveTo.toISOString().split('T')[0],
                isActive: item.isActive,
                createdAt: item.createdAt.toISOString(),
                creator: {
                    id: item.creator.id,
                    email: item.creator.email,
                    firstName: item.creator.firstName,
                    lastName: item.creator.lastName
                },
                updatedAt: item.updatedAt.toISOString(),
                updater: {
                    id: item.updater.id,
                    email: item.updater.email,
                    firstName: item.updater.firstName,
                    lastName: item.updater.lastName
                }
            })),
            pageInfo: {
                totalItems: pageInfo.totalItems,
                pageSize: pageInfo.pageSize,
                currentPage: pageInfo.currentPage
            }
        };

        const res = QueryDoctorAvailabilityRes.fromJson(jsonResponse);

        return ResEither.data(res);
    }
    catch (error) {
        const apiError = AppError.fromAny(error);
        return ResEither.error(apiError);
    }
}

export async function upsertDoctorAvailability(req: UpsertDoctorAvailabilityReq): Promise<ResEither<AppError, number>> {
    try {
        // For fake implementation, just return the id or generate a new one
        const maxId = Math.max(...doctorAvailabilityJson.map((item: any) => item.id));
        const id = req.id ?? maxId + 1;
        return ResEither.data(id);
    }
    catch (error) {
        const apiError = AppError.fromAny(error);
        return ResEither.error(apiError);
    }
}


export async function getDoctorAvailabilityById(id: number): Promise<ResEither<AppError, DoctorAvailability>> {
    try {
        const json = doctorAvailabilityJson.find((item: any) => item.id === id);
        if (!json) {
            throw new Error(`Doctor availability with id ${id} not found`);
        }
        const availability = DoctorAvailability.fromJson(json);
        return ResEither.data(availability);
    }
    catch (error) {
        const apiError = AppError.fromAny(error);
        return ResEither.error(apiError);
    }
}

export async function deleteDoctorAvailability(id: number): Promise<ResEither<AppError, void>> {
    try {
        await new Promise((resolve) => setTimeout(resolve, 200));
        return ResEither.data(undefined);
    }
    catch (error) {
        const apiError = AppError.fromAny(error);
        return ResEither.error(apiError);
    }
}

export async function queryDoctorUnavailabilities(req: QueryDoctorUnavailabilityReq): Promise<ResEither<AppError, QueryDoctorUnavailabilityRes>> {
    try {
        let data = [...doctorUnavailabilityJson];

        if (req.searchQuery) {
            const query = req.searchQuery.toLowerCase();
            data = data.filter(item => item.reason?.toLowerCase().includes(query));
        }

        const totalItems = data.length;
        const startIndex = (req.page - 1) * req.pageSize;
        const endIndex = Math.min(startIndex + req.pageSize, totalItems);
        const items = data.slice(startIndex, endIndex).map(item => DoctorUnavailability.fromJson(item));

        const pageInfo = new PageInfo({
            totalItems,
            pageSize: req.pageSize,
            currentPage: req.page
        });

        const jsonResponse = {
            items: items.map(item => ({
                id: item.id,
                date: item.date.toISOString(),
                reason: item.reason,
                creator: {
                    id: item.creator.id,
                    email: item.creator.email,
                    firstName: item.creator.firstName,
                    lastName: item.creator.lastName
                },
                createdAt: item.createdAt.toISOString(),
                updater: {
                    id: item.updater.id,
                    email: item.updater.email,
                    firstName: item.updater.firstName,
                    lastName: item.updater.lastName
                },
                updatedAt: item.updatedAt.toISOString()
            })),
            pageInfo: {
                totalItems: pageInfo.totalItems,
                pageSize: pageInfo.pageSize,
                currentPage: pageInfo.currentPage
            }
        };

        const res = QueryDoctorUnavailabilityRes.fromJson(jsonResponse);

        return ResEither.data(res);
    }
    catch (error) {
        const apiError = AppError.fromAny(error);
        return ResEither.error(apiError);
    }
}

export async function upsertDoctorUnavailability(req: UpsertDoctorUnavailabilityReq): Promise<ResEither<AppError, number>> {
    try {
        // For fake implementation, just return the id or generate a new one
        const maxId = Math.max(...doctorUnavailabilityJson.map(item => item.id));
        const id = req.id ?? maxId + 1;
        return ResEither.data(id);
    }
    catch (error) {
        const apiError = AppError.fromAny(error);
        return ResEither.error(apiError);
    }
}


export async function getDoctorUnavailabilityById(id: number): Promise<ResEither<AppError, DoctorUnavailability>> {
    try {
        const json = doctorUnavailabilityJson.find(item => item.id === id);
        if (!json) {
            throw new Error(`Doctor unavailability with id ${id} not found`);
        }
        const unavailability = DoctorUnavailability.fromJson(json);
        return ResEither.data(unavailability);
    }
    catch (error) {
        const apiError = AppError.fromAny(error);
        return ResEither.error(apiError);
    }
}

export async function deleteDoctorUnavailability(id: number): Promise<ResEither<AppError, void>> {
    try {
        await new Promise((resolve) => setTimeout(resolve, 200));
        return ResEither.data(undefined);
    }
    catch (error) {
        const apiError = AppError.fromAny(error);
        return ResEither.error(apiError);
    }
}