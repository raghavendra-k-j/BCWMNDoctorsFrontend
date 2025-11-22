import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { PagedRes } from "@/domain/common/models/paged-res";
import { addDoctorFeeAdminEndpoint, addDoctorFeeEndpoint, createStaffEndpoint, deactivateDoctorFeeEndpoint, deactivateStaffEndpoint, getStaffDetailByIdEndpoint, listDoctorFeesEndpoint, queryStaffsEndpoint, updateDigitalSignatureEndpoint, updateProfilePictureEndpoint, updateRegistrationCertificateEndpoint, updateStaffEndpoint, generateSlotsEndpoint, listDoctorSlotsEndpoint } from "@/features/shared/endpoints/staff-mgmt";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import type { CreateDoctorFeeReq } from "../models/create-doctor-fee-req";
import { DoctorFeeDetailsSchema, type DoctorFeeDetails } from "../models/doctor-fee-details";
import type { DoctorFeeListItem } from "../models/doctor-fee-list-item";
import { DoctorFeeListItemSchema } from "../models/doctor-fee-list-item";
import type { QueryStaffReq } from "../models/query-staff-models";
import { parseStaffDetails, type StaffDetails } from "../models/staff-details";
import type { StaffListItem } from "../models/staff-list-item";
import { StaffListItemSchema } from "../models/staff-list-item";
import type { GenerateSlotsReq } from '@/domain/appt/models/generate-slots-req';
import type { DoctorSlotListItem } from '@/domain/appt/models/doctor-slot';
import { DoctorSlotListItemSchema } from '@/domain/appt/models/doctor-slot';
import { SlotInfoSchema, type SlotInfo } from '@/domain/appt/models/doctor-slot';
import type { UploadStaffPictureReq, UploadStaffRegistrationCertificateReq, UploadStaffSignatureReq } from "../models/upsert-staff-media";
import type { StaffUpsertReq } from "../models/upsert-user-models";

export async function queryStaff(req: QueryStaffReq): Promise<ResEither<AppError, PagedRes<StaffListItem>>> {
    try {
        const response = await api.client.post(queryStaffsEndpoint, req);
        const result = PagedRes.fromJson(response.data, StaffListItemSchema.parse);
        return ResEither.data(result);
    }
    catch (error) {
        logger.error("Error querying staff:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function upsertStaff(req: StaffUpsertReq): Promise<ResEither<AppError, StaffDetails>> {
    try {
        let resolvedEndpoint: string = req.staffId === null ? createStaffEndpoint : updateStaffEndpoint(req.staffId);
        let response = await api.client.post(resolvedEndpoint, req);
        return ResEither.data(parseStaffDetails(response.data));
    }
    catch (error) {
        logger.error("Error upserting staff:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function getStaffDetailsById(staffId: string): Promise<ResEither<AppError, StaffDetails>> {
    try {
        const response = await api.client.get(getStaffDetailByIdEndpoint(staffId));
        const userDetails = parseStaffDetails(response.data);
        return ResEither.data(userDetails);
    }
    catch (error) {
        logger.error("Error fetching staff details:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


export async function deactivateStaffById({ staffId, reason }: { staffId: string; reason: string; }): Promise<ResEither<AppError, StaffDetails>> {
    try {
        const response = await api.client.post(deactivateStaffEndpoint(staffId), { reason: reason });
        return ResEither.data(parseStaffDetails(response.data));
    }
    catch (error) {
        logger.error("Error deactivating staff:", error);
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
        return ResEither.data(parseStaffDetails(response.data));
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
        return ResEither.data(parseStaffDetails(response.data));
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
        return ResEither.data(parseStaffDetails(response.data));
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

export async function generateSlots(staffId: string, req: GenerateSlotsReq): Promise<ResEither<AppError, DoctorSlotListItem>> {
    try {
        if (!req.doctorId) {
            req.doctorId = staffId;
        }
        const response = await api.client.post(generateSlotsEndpoint(staffId), req);
        return ResEither.data(DoctorSlotListItemSchema.parse(response.data));
    }
    catch (error) {
        logger.error("Error generating slots for staff:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function listDoctorSlots(staffId: string, startDate?: Date, endDate?: Date): Promise<ResEither<AppError, SlotInfo[]>> {
    try {
        const params = new URLSearchParams();
        if (startDate) {
            params.append('startDate', startDate.toISOString().split('T')[0]);
        }
        if (endDate) {
            params.append('endDate', endDate.toISOString().split('T')[0]);
        }
        const response = await api.client.get(`${listDoctorSlotsEndpoint(staffId)}?${params.toString()}`);
        const result = response.data.map((item: any) => SlotInfoSchema.parse(item));
        return ResEither.data(result);
    }
    catch (error) {
        logger.error("Error listing doctor slots:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}