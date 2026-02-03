import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import type { DoctorSlotListItem } from '@/domain/appt/models/doctor-slot';
import { DoctorSlotListItemSchema, SlotInfoSchema, type SlotInfo } from '@/domain/appt/models/doctor-slot';
import type { CreateTimeSlotReq, DoctorTimeslot } from '@/domain/appt/models/doctor-timeslot';
import { DoctorTimeslotSchema } from '@/domain/appt/models/doctor-timeslot';
import type { GenerateSlotsReq } from '@/domain/appt/models/generate-slots-req';
import { PagedRes } from "@/domain/common/models/paged-res";
import {
    addDoctorFeeAdminEndpoint,
    addDoctorFeeEndpoint,
    createDoctorTimeslotEndpoint,
    createStaffEndpoint,
    deactivateDoctorFeeEndpoint,
    deactivateStaffEndpoint,
    generateSlotsEndpoint,
    getStaffDetailByIdEndpoint,
    getStaffUpsertPolicyEndpoint,
    listDoctorFeesEndpoint,
    listDoctorSlotsEndpoint,
    listDoctorTimeslotsEndpoint,
    queryStaffsEndpoint,
    updateDigitalSignatureEndpoint,
    updateDoctorProfileEndpoint,
    updateProfilePictureEndpoint,
    updateRegistrationCertificateEndpoint,
    updateStaffEndpoint
} from "@/features/shared/endpoints/staff-mgmt";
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
import { DoctorProfileDetailsSchema, type DoctorProfileDetails, type DoctorProfileUpdateReq, type StaffUpsertReq, StaffUpsertPolicySchema, type StaffUpsertPolicy } from "../models/staff-upsert-models";

//region Query Staff
export async function queryStaff(req: QueryStaffReq): Promise<ResEither<AppError, PagedRes<StaffListItem>>> {
    try {
        const response = await api.client.post(queryStaffsEndpoint, req);
        const result = PagedRes.fromJson(response.data, StaffListItemSchema.parse);
        return ResEither.data(result);
    } catch (error) {
        logger.error("Error querying staff:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//endregion

//region Upsert Staff
export async function upsertStaff(staffId: string | null, req: StaffUpsertReq): Promise<ResEither<AppError, StaffDetails>> {
    try {
        let resolvedEndpoint: string = staffId === null ? createStaffEndpoint : updateStaffEndpoint(staffId);
        let response = await api.client.post(resolvedEndpoint, req);
        return ResEither.data(parseStaffDetails(response.data));
    } catch (error) {
        logger.error("Error upserting staff:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//endregion

//#region Update Doctor Profile
export async function updateDoctorProfile(staffId: string, req: DoctorProfileUpdateReq): Promise<ResEither<AppError, DoctorProfileDetails>> {
    try {
        const response = await api.client.post(updateDoctorProfileEndpoint(staffId), req);
        return ResEither.data(DoctorProfileDetailsSchema.parse(response.data));
    } catch (error) {
        logger.error("Error updating doctor profile:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion

//region Get Staff Details
export async function getStaffDetailsById(staffId: string): Promise<ResEither<AppError, StaffDetails>> {
    try {
        const response = await api.client.get(getStaffDetailByIdEndpoint(staffId));
        const userDetails = parseStaffDetails(response.data);
        return ResEither.data(userDetails);
    } catch (error) {
        logger.error("Error fetching staff details:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//endregion

//region Deactivate Staff
export async function deactivateStaffById({ staffId, reason }: { staffId: string; reason: string; }): Promise<ResEither<AppError, StaffDetails>> {
    try {
        const response = await api.client.post(deactivateStaffEndpoint(staffId), { reason: reason });
        return ResEither.data(parseStaffDetails(response.data));
    } catch (error) {
        logger.error("Error deactivating staff:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//endregion

//region Get Staff Upsert Policy
export async function getStaffUpsertPolicy(): Promise<ResEither<AppError, StaffUpsertPolicy>> {
    try {
        const endpoint = getStaffUpsertPolicyEndpoint();
        const response = await api.client.get(endpoint);
        const policy = StaffUpsertPolicySchema.parse(response.data);
        return ResEither.data(policy);
    } catch (error) {
        logger.error("Error fetching staff upsert policy:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//endregion


//region Upload Staff Profile Picture
export async function uploadStaffProfilePicture(staffId: string, file: File | null): Promise<ResEither<AppError, StaffDetails>> {
    return uploadStaffFile(staffId, file, updateProfilePictureEndpoint, 'profile picture');
}
//endregion

//region Upload Staff Registration Certificate
export async function uploadStaffRegistrationCertificate(staffId: string, file: File | null): Promise<ResEither<AppError, StaffDetails>> {
    return uploadStaffFile(staffId, file, updateRegistrationCertificateEndpoint, 'registration certificate');
}
//endregion

//region Upload Staff Digital Signature
export async function uploadStaffDigitalSignature(staffId: string, file: File | null): Promise<ResEither<AppError, StaffDetails>> {
    return uploadStaffFile(staffId, file, updateDigitalSignatureEndpoint, 'digital signature');
}
//endregion

//region Upload Staff File (generic)
async function uploadStaffFile(
    staffId: string,
    file: File | null,
    endpointResolver: (id: string) => string,
    uploadLabel: string
): Promise<ResEither<AppError, StaffDetails>> {
    try {
        const formData = new FormData();
        if (file !== null) {
            formData.append('file', file);
        }
        const response = await api.client.post(endpointResolver(staffId), formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return ResEither.data(parseStaffDetails(response.data));
    } catch (error) {
        logger.error(`Error uploading staff ${uploadLabel}:`, error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//endregion

//region Add Doctor Fee (Doctor Context)
export async function addDoctorFeeForDoctor(staffId: string, req: CreateDoctorFeeReq): Promise<ResEither<AppError, DoctorFeeDetails>> {
    try {
        const response = await api.client.post(addDoctorFeeEndpoint(staffId), req);
        return ResEither.data(DoctorFeeDetailsSchema.parse(response.data));
    } catch (error) {
        logger.error("Error adding doctor fee for doctor:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//endregion

//region List Doctor Fees
export async function listDoctorFees(staffId: string): Promise<ResEither<AppError, DoctorFeeListItem[]>> {
    try {
        const response = await api.client.get(listDoctorFeesEndpoint(staffId));
        const result = response.data.map((item: any) => DoctorFeeListItemSchema.parse(item));
        return ResEither.data(result);
    } catch (error) {
        logger.error("Error listing doctor fees:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//endregion

//region Add Doctor Fee (Admin Context)
export async function addDoctorFee(req: CreateDoctorFeeReq): Promise<ResEither<AppError, DoctorFeeDetails>> {
    try {
        const response = await api.client.post(addDoctorFeeAdminEndpoint, req);
        return ResEither.data(DoctorFeeDetailsSchema.parse(response.data));
    } catch (error) {
        logger.error("Error adding doctor fee:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//endregion

//region Deactivate Doctor Fee
export async function deactivateDoctorFee(feeId: string, reason: string): Promise<ResEither<AppError, DoctorFeeDetails>> {
    try {
        const response = await api.client.post(deactivateDoctorFeeEndpoint(feeId), { reason });
        return ResEither.data(DoctorFeeDetailsSchema.parse(response.data));
    } catch (error) {
        logger.error("Error deactivating doctor fee:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//endregion

//region Generate Slots
export async function generateSlots(staffId: string, req: GenerateSlotsReq): Promise<ResEither<AppError, DoctorSlotListItem>> {
    try {
        if (!req.doctorId) {
            req.doctorId = staffId;
        }
        const response = await api.client.post(generateSlotsEndpoint(staffId), req);
        return ResEither.data(DoctorSlotListItemSchema.parse(response.data));
    } catch (error) {
        logger.error("Error generating slots for staff:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//endregion

//region List Doctor Slots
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
    } catch (error) {
        logger.error("Error listing doctor slots:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//endregion

//region Create Doctor Timeslot
export async function createDoctorTimeslot(req: CreateTimeSlotReq): Promise<ResEither<AppError, number>> {
    try {
        const response = await api.client.post(createDoctorTimeslotEndpoint, req);
        return ResEither.data(response.data as number); // Returns the created slot ID
    } catch (error) {
        logger.error("Error creating doctor timeslot:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//endregion

//region List Doctor Timeslots
export async function listDoctorTimeslots(doctorId: number): Promise<ResEither<AppError, DoctorTimeslot[]>> {
    try {
        const response = await api.client.get(listDoctorTimeslotsEndpoint(doctorId));
        const result = response.data.map((item: any) => DoctorTimeslotSchema.parse(item));
        return ResEither.data(result);
    } catch (error) {
        logger.error("Error listing doctor timeslots:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//endregion
