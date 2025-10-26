import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { DoctorUnavailability } from "@/domain/availability/models/doctor-unavailability";
import { QueryDoctorUnavailabilityReq, QueryDoctorUnavailabilityRes } from "@/domain/availability/models/query-doctor-unavailability-models";
import { UpsertDoctorUnavailabilityReq } from "@/domain/availability/models/upsert-doctor-unavailability-models";
import { PageInfo } from "@/domain/common/models/page-info";
import { doctorUnavailabilityJson } from "@/fakedb/doctor-unavailability";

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