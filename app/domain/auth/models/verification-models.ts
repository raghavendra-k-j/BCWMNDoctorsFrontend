import { UserType } from "@/domain/common/models/user-type";
import { z } from "zod";

// ============================================================================
// Enums
// ============================================================================

export type OtpChannel = "EMAIL" | "SMS" | "WHATSAPP";

// ============================================================================
// Request Models
// ============================================================================

export interface InitiateEmailVerificationReq {
    facilityId: number;
    userType: string;
    userId: number;
    email?: string;
}

export interface ConfirmEmailVerificationReq {
    facilityId: number;
    verificationId: number;
    code: string;
    userType: string;
    userId: number;
    maxAttempts: number;
}

export interface InitiatePhoneVerificationReq {
    facilityId: number;
    userType: string;
    userId: number;
    channel: OtpChannel;
    phoneNumber?: string;
}

export interface ConfirmPhoneVerificationReq {
    facilityId: number;
    verificationId: number;
    code: string;
    userType: string;
    userId: number;
    maxAttempts: number;
}

// ============================================================================
// Response Models
// ============================================================================

export const InitiateVerificationResSchema = z.object({
    verificationId: z.number(),
});

export type InitiateVerificationRes = z.infer<typeof InitiateVerificationResSchema>;

export const ConfirmVerificationResSchema = z.object({
    verificationId: z.number(),
    success: z.boolean(),
});

export type ConfirmVerificationRes = z.infer<typeof ConfirmVerificationResSchema>;

//#region Contact Verification Status 
export const ContactVerificationStatusSchema = z.object({
    emailVerificationEnabled: z.boolean(),
    emailVerificationRequired: z.boolean(),
    emailVerified: z.boolean(),
    phoneVerificationEnabled: z.boolean(),
    phoneVerificationRequired: z.boolean(),
    phoneVerified: z.boolean(),
});
export type ContactVerificationStatus = z.infer<typeof ContactVerificationStatusSchema>;


export const UserOnboardingStatusSchema = z.object({
    userType: z.string().transform((v) => UserType.fromValue(v)),
    contactVerificationStatus: ContactVerificationStatusSchema,
});
export type UserOnboardingStatus = z.infer<typeof UserOnboardingStatusSchema>;


export const StaffOnboardingStatusSchema = UserOnboardingStatusSchema.extend({
    doctorProfileEnabled: z.boolean(),
    doctorProfileRequired: z.boolean(),
    doctorProfileComplete: z.boolean(),
});
export type StaffOnboardingStatus = z.infer<typeof StaffOnboardingStatusSchema>;


export const PatientOnboardingStatusSchema = UserOnboardingStatusSchema;
export type PatientOnboardingStatus = z.infer<typeof PatientOnboardingStatusSchema>;
//#endregion