import { z } from "zod";

// ============================================================================
// Request Models
// ============================================================================

export interface Initiate2faReq {
    recipient: string;    // phone number (or email if channelType is email)
    userType: string;     // "STAFF" or "PATIENT"
    channelType: string;  // "sms" | "whatsapp" | "email"
}

export interface Verify2faOtpReq {
    otpSessionId: string;
    otp: string;
}

export interface Resend2faOtpReq {
    otpSessionId: string;
}

// ============================================================================
// Response Models
// ============================================================================

export const Initiate2faResSchema = z.object({
    otpSessionId: z.string(),
    maskedIdentifier: z.string().optional(),
    channel: z.string().optional(),
});

export type Initiate2faRes = z.infer<typeof Initiate2faResSchema>;

export const Verify2faOtpResSchema = z.object({
    message: z.string(),
});

export type Verify2faOtpRes = z.infer<typeof Verify2faOtpResSchema>;

export const MessageResSchema = z.object({
    message: z.string(),
});

export type MessageRes = z.infer<typeof MessageResSchema>;

// ============================================================================
// Channel Options
// ============================================================================

export type TwoFaChannel = "sms" | "whatsapp" | "email";

export const TWO_FA_CHANNELS: { value: TwoFaChannel; label: string }[] = [
    { value: "sms", label: "SMS" },
    { value: "whatsapp", label: "WhatsApp" },
    { value: "email", label: "Email" },
];
