import { z } from "zod";
import { PhoneOtpChannelSchema, type PhoneOtpChannel } from "./phone-otp-channel";

/**
 * Password Reset Policy - Configuration for password reset methods.
 * Determines which reset options (email/phone) are available.
 */
export const PasswordResetPolicySchema = z.object({
    /** Whether email-based password reset is enabled */
    emailResetEnabled: z.boolean(),
    /** Whether phone-based password reset is enabled */
    phoneResetEnabled: z.boolean(),
    /** Length of OTP code */
    otpLength: z.number(),
    /** Available OTP channels for phone reset (SMS, WhatsApp) */
    otpChannels: z.array(PhoneOtpChannelSchema).optional(),
    /** Default OTP channel for phone reset */
    defaultOtpChannel: PhoneOtpChannelSchema.nullable().optional(),
});

export type PasswordResetPolicy = z.infer<typeof PasswordResetPolicySchema>;

/**
 * Parse password reset policy from JSON response.
 */
export function parsePasswordResetPolicy(json: unknown): PasswordResetPolicy {
    return PasswordResetPolicySchema.parse(json);
}
