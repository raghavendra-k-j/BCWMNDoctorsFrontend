import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { PagedRes } from "@/domain/common/models/paged-res";
import type { UpdateActivatableReq } from "@/domain/common/models/update-activable-req";
import { createStaffEndpoint, getStaffDetailByIdEndpoint, queryStaffsEndpoint, updateDigitalSignatureEndpoint, updateProfilePictureEndpoint, updateRegistrationCertificateEndpoint, updateStaffEndpoint, updateStaffStatusEndpoint } from "@/features/shared/endpoints/staff-mgmt";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import type { QueryStaffsReq } from "../models/query-users-models";
import { StaffDetails } from "../models/staff-details";
import type { StaffListItem } from "../models/staff-list-item";
import { StaffListItemSchema } from "../models/staff-list-item";
import type { UploadStaffPictureReq, UploadStaffRegistrationCertificateReq, UploadStaffSignatureReq } from "../models/upsert-staff-media";
import type { StaffUpsertReq } from "../models/upsert-user-models";
import type { StaffId } from "@/domain/common/types/staff-id";

export async function queryStaffs(req: QueryStaffsReq): Promise<ResEither<AppError, PagedRes<StaffListItem>>> {
    try {
        const response = await api.client.post(queryStaffsEndpoint, req);
        const result = PagedRes.fromJson(response.data, StaffListItemSchema.parse);
        return ResEither.data(result);
    }
    catch (error) {
        logger.error("Error querying staffs:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function upsertStaff(req: StaffUpsertReq): Promise<ResEither<AppError, StaffDetails>> {
    try {
        let resolvedEndpoint: string = req.id === null ? createStaffEndpoint : updateStaffEndpoint(req.id);
        let response = await api.client.post(resolvedEndpoint, req);
        return ResEither.data(StaffDetails.fromJson(response.data));
    }
    catch (error) {
        logger.error("Error upserting staff:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getStaffDetailsById(id: StaffId): Promise<ResEither<AppError, StaffDetails>> {
    try {
        const response = await api.client.get(getStaffDetailByIdEndpoint(id));
        const userDetails = StaffDetails.fromJson(response.data);
        return ResEither.data(userDetails);
    }
    catch (error) {
        logger.error("Error fetching staff details:", error);
        const appError = parseApiError(error);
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
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function uploadStaffProfilePicture(req: UploadStaffPictureReq): Promise<ResEither<AppError, StaffDetails>> {
    logger.info("uploadStaffProfilePicture called for staff ID:", req.staffId);
    try {
        const formData = new FormData();
        if (req.file !== null) {
            formData.append('file', req.file);
        }
        const response = await api.client.post(updateProfilePictureEndpoint(req.staffId), formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return ResEither.data(StaffDetails.fromJson(response.data));
    }
    catch (error) {
        logger.error("Error uploading staff profile picture:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function uploadStaffRegistrationCertificate(req: UploadStaffRegistrationCertificateReq): Promise<ResEither<AppError, StaffDetails>> {
    try {
        const formData = new FormData();
        if (req.file !== null) {
            formData.append('file', req.file);
        }
        const response = await api.client.put(updateRegistrationCertificateEndpoint(req.staffId), formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return ResEither.data(StaffDetails.fromJson(response.data));
    }
    catch (error) {
        logger.error("Error uploading staff registration certificate:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function uploadStaffDigitalSignature(req: UploadStaffSignatureReq): Promise<ResEither<AppError, StaffDetails>> {
    try {
        const formData = new FormData();
        if (req.file !== null) {
            formData.append('file', req.file);
        }
        const response = await api.client.put(updateDigitalSignatureEndpoint(req.staffId), formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return ResEither.data(StaffDetails.fromJson(response.data));
    }
    catch (error) {
        logger.error("Error uploading staff digital signature:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}