import { DoctorProfileSetupStatusSchema } from "@/domain/common/models/doctor-profile-setup-status";
import { EmailVerificationStatusSchema, PhoneVerificationStatusSchema } from "@/domain/common/models/verification-status";
import { Gender } from "@/domain/common/models/gender";
import { StaffActor } from "@/domain/common/models/staff-actor";
import { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import z from "zod";
import { DoctorDetailsSchema } from "./doctor-details";

export const StaffDetailsSchema = z.object({
    // IDs
    staffId: z.string(),
    facilityId: z.string(),

    // Role
    role: z.any().transform(val => StaffRoleBase.fromJson(val)),

    // Personal Info
    username: z.string(),
    salutation: z.string().nullable(),
    firstName: z.string(),
    lastName: z.string().nullable(),
    email: z.string(),
    phone: z.string().nullable(),
    gender: z.string().transform(val => Gender.fromValue(val)),

    // Profile Picture
    profilePictureUrl: z.string().nullable(),
    showProfilePicture: z.boolean().nullable(),

    // Status
    isActive: z.boolean().nullable(),
    accountSetupCompleted: z.boolean(),
    emailVerification: EmailVerificationStatusSchema,
    phoneVerification: PhoneVerificationStatusSchema,
    doctorProfileSetup: DoctorProfileSetupStatusSchema.nullable(),
    inactivatedAt: z.string().nullable().transform(val => val ? new Date(val) : null),
    inactivatedReason: z.string().nullable(),

    // Audit
    createdAt: z.string().transform(val => new Date(val)),
    creator: z.any().nullable().transform(val => val ? StaffActor.fromJson(val) : null),
    updatedAt: z.string().nullable().transform(val => val ? new Date(val) : null),
    updater: z.any().nullable().transform(val => val ? StaffActor.fromJson(val) : null),

    // Doctor Details
    doctorDetails: DoctorDetailsSchema.nullable(),
});

export type StaffDetails = z.infer<typeof StaffDetailsSchema>;

export function staffFullName(staff: StaffDetails): string {
    return staff.lastName ? `${staff.firstName} ${staff.lastName}` : staff.firstName;
}

export function parseStaffDetails(json: any): StaffDetails {
    return StaffDetailsSchema.parse(json);
}
