import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { PagedRes } from "@/domain/common/models/paged-res";
import type { UpdateActivatableReq } from "@/domain/common/models/update-activable-req";
import { addDoctorFeeAdminEndpoint, addDoctorFeeEndpoint, createStaffEndpoint, deactivateDoctorFeeEndpoint, getStaffDetailByIdEndpoint, listDoctorFeesEndpoint, queryStaffsEndpoint, updateDigitalSignatureEndpoint, updateProfilePictureEndpoint, updateRegistrationCertificateEndpoint, updateStaffEndpoint, updateStaffStatusEndpoint } from "@/features/shared/endpoints/staff-mgmt";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import type { CreateDoctorFeeReq } from "../models/create-doctor-fee-req";
import { type DoctorFeeDetails, DoctorFeeDetailsSchema } from "../models/doctor-fee-details";
import type { DoctorFeeListItem } from "../models/doctor-fee-list-item";
import { DoctorFeeListItemSchema } from "../models/doctor-fee-list-item";
import type { QueryStaffsReq } from "../models/query-users-models";
import { StaffDetails } from "../models/staff-details";
import type { StaffListItem } from "../models/staff-list-item";
import { StaffListItemSchema } from "../models/staff-list-item";
import type { UploadStaffPictureReq, UploadStaffRegistrationCertificateReq, UploadStaffSignatureReq } from "../models/upsert-staff-media";
import type { StaffUpsertReq } from "../models/upsert-user-models";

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
        let resolvedEndpoint: string = req.staffId === null ? createStaffEndpoint : updateStaffEndpoint(req.staffId);
        let response = await api.client.post(resolvedEndpoint, req);
        return ResEither.data(StaffDetails.fromJson(response.data));
    }
    catch (error) {
        logger.error("Error upserting staff:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getStaffDetailsById(id: string): Promise<ResEither<AppError, StaffDetails>> {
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

export async function addDoctorFeeForDoctor(staffId: string, req: CreateDoctorFeeReq): Promise<ResEither<AppError, DoctorFeeDetails>> {
    try {
        const response = await api.client.post(addDoctorFeeEndpoint(staffId), req);
        return ResEither.data(DoctorFeeDetailsSchema.parse(response.data));
    }
    catch (error) {
        logger.error("Error adding doctor fee for doctor:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function listDoctorFees(staffId: string): Promise<ResEither<AppError, DoctorFeeListItem[]>> {
    try {
        const response = await api.client.get(listDoctorFeesEndpoint(staffId));
        const result = response.data.map((item: any) => DoctorFeeListItemSchema.parse(item));
        return ResEither.data(result);
    }
    catch (error) {
        logger.error("Error listing doctor fees:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function addDoctorFee(req: CreateDoctorFeeReq): Promise<ResEither<AppError, DoctorFeeDetails>> {
    try {
        const response = await api.client.post(addDoctorFeeAdminEndpoint, req);
        return ResEither.data(DoctorFeeDetailsSchema.parse(response.data));
    }
    catch (error) {
        logger.error("Error adding doctor fee:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function deactivateDoctorFee(feeId: string, reason: string): Promise<ResEither<AppError, DoctorFeeDetails>> {
    try {
        const response = await api.client.post(deactivateDoctorFeeEndpoint(feeId), { reason });
        return ResEither.data(DoctorFeeDetailsSchema.parse(response.data));
    }
    catch (error) {
        logger.error("Error deactivating doctor fee:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}