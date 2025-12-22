import { z } from "zod";
import type { OtpChannel } from "./verification-models";
import { UserType } from "@/domain/common/models/user-type";

export interface InitiatePasswordResetReq {
    facilityId: number;
    userType: UserType;
    email?: string;
    phone?: string;
    otpChannel?: OtpChannel;
}

export interface ResendPasswordResetOtpReq {
    facilityId: number;
    verificationId: number;
    newChannel?: OtpChannel;
}

export interface VerifyPasswordResetOtpReq {
    facilityId: number;
    verificationId: number;
    code: string;
    maxAttempts?: number;
}

export interface ResetPasswordReq {
    facilityId: number;
    verificationId: number;
    newPassword: string;
}

// ============================================================================
// Response Models
// ============================================================================

export const InitiatePasswordResetResSchema = z.object({
    verificationId: z.number(),
    maskedIdentifier: z.string(),
    channel: z.enum(["EMAIL", "SMS", "WHATSAPP"]),
});

export type InitiatePasswordResetRes = z.infer<typeof InitiatePasswordResetResSchema>;

export const VerifyPasswordResetOtpResSchema = z.object({
    verificationId: z.number(),
    success: z.boolean(),
});

export type VerifyPasswordResetOtpRes = z.infer<typeof VerifyPasswordResetOtpResSchema>;
