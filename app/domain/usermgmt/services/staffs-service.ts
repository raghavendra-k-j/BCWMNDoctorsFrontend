import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { createStaffEndpoint, getStaffDetailByIdEndpoint, queryStaffsEndpoint, updateProfilePictureEndpoint, updateStaffEndpoint, updateStaffStatusEndpoint } from "@/features/shared/endpoints/staff-mgmt";
import { api } from "@/infra/api/api";
import type { UserId } from "../../common/types/user-id";
import type { QueryStaffsReq } from "../models/query-users-models";
import { PagedRes } from "@/domain/common/models/paged-res";
import { StaffListItemSchema } from "../models/staff-list-item";
import type { StaffListItem } from "../models/staff-list-item";
import { UpdateProfilePhotoReq, UpdateProfilePhotoRes } from "../models/update-profile-photo-models";
import { StaffDetails } from "../models/user-detail";
import type { StaffUpsertReq } from "../models/upsert-user-models";
import type { UpdateActivatableReq } from "@/domain/common/models/update-activable-req";
import { logger } from "@/core/utils/logger";

export async function queryStaffs(req: QueryStaffsReq): Promise<ResEither<AppError, PagedRes<StaffListItem>>> {
    try {
        const response = await api.client.post(queryStaffsEndpoint, req);
        const result = PagedRes.fromJson(response.data, StaffListItemSchema.parse);
        return ResEither.data(result);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function upsertUser(req: StaffUpsertReq): Promise<ResEither<AppError, UserId>> {
    try {
        let resolvedEndpoint: string = req.id === null ? createStaffEndpoint : updateStaffEndpoint(req.id);
        let response = await api.client.post(resolvedEndpoint, req);
        return ResEither.data(response.data);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function getUserDetailById(userId: UserId): Promise<ResEither<AppError, StaffDetails>> {
    try {
        const response = await api.client.get(getStaffDetailByIdEndpoint(userId));
        const userDetails = StaffDetails.fromJson(response.data);
        return ResEither.data(userDetails);
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function updateProfilePhoto(req: UpdateProfilePhotoReq): Promise<ResEither<AppError, UpdateProfilePhotoRes>> {
    try {
        const formData = new FormData();
        if (req.photoBlob) {
            formData.append('photo', req.photoBlob);
        }
        const response = await api.client.put(updateProfilePictureEndpoint(req.userId), formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return ResEither.data(new UpdateProfilePhotoRes({ profileUrl: response.data.profileUrl }));
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function updateStaffStatus(req: UpdateActivatableReq): Promise<ResEither<AppError, StaffDetails>> {
    try {
        const response = await api.client.post(updateStaffStatusEndpoint(req.id), req);
        return ResEither.data(StaffDetails.fromJson(response.data));
    }
    catch (error) {
        logger.error("Error updating staff status:", error);
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}