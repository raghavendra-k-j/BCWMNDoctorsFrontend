import { Gender } from "@/domain/common/models/gender";
import { StaffActor } from "@/domain/common/models/staff-actor";
import { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import z from "zod";
import { DoctorDetailsSchema } from "./doctor-details";

export const StaffDetailsSchema = z.object({
    staffId: z.string(),
    facilityId: z.string(),
    branchId: z.string(),
    role: z.any().transform(val => StaffRoleBase.fromJson(val)),
    username: z.string(),
    firstName: z.string(),
    lastName: z.string().nullable(),
    email: z.string(),
    phone: z.string().nullable(),
    gender: z.string().transform(val => Gender.fromValue(val)),
    profilePictureUrl: z.string().nullable(),
    showProfilePicture: z.boolean(),
    tacAccept: z.boolean(),
    tacAcceptedAt: z.string().nullable().transform(val => val ? new Date(val) : null),
    isActive: z.boolean(),
    inactivatedAt: z.string().nullable().transform(val => val ? new Date(val) : null),
    inactivatedReason: z.string().nullable(),
    createdAt: z.string().transform(val => new Date(val)),
    creator: z.any().nullable().transform(val => val ? StaffActor.fromJson(val) : null),
    updatedAt: z.string().nullable().transform(val => val ? new Date(val) : null),
    updater: z.any().nullable().transform(val => val ? StaffActor.fromJson(val) : null),
    doctorDetails: DoctorDetailsSchema.nullable(),
});

export type StaffDetails = z.infer<typeof StaffDetailsSchema>;

export function staffFullName(staff: StaffDetails): string {
    return staff.lastName ? `${staff.firstName} ${staff.lastName}` : staff.firstName;
}

export function parseStaffDetails(json: any): StaffDetails {
    return StaffDetailsSchema.parse(json);
}