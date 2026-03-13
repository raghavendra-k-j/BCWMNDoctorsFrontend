import { z } from "zod";

//#region Initiate Password Reset
export interface InitiatePasswordResetReq {
    recipient: string;
    userType: string;
    channelType: string;
}

export const InitiatePasswordResetResSchema = z.object({
    otpSessionId: z.string(),
    maskedIdentifier: z.string().optional(),
});

export type InitiatePasswordResetRes = z.infer<typeof InitiatePasswordResetResSchema>;
//#endregion


//#region Resend Password Reset OTP
export interface ResendPasswordResetOtpReq {
    otpSessionId: string;
}

export const ResendPasswordResetOtpResSchema = z.object({
    otpSessionId: z.string().optional(),
    message: z.string().optional(),
});

export type ResendPasswordResetOtpRes = z.infer<typeof ResendPasswordResetOtpResSchema>;
//#endregion


//#region Verify Password Reset OTP
export interface VerifyPasswordResetOtpReq {
    otpSessionId: string;
    otp: string;
}

export const VerifyPasswordResetOtpResSchema = z.object({
    message: z.string().optional(),
});

export type VerifyPasswordResetOtpRes = z.infer<typeof VerifyPasswordResetOtpResSchema>;
//#endregion


//#region Set Password
export interface SetPasswordReq {
    otpSessionId: string;
    password: string;
}
//#endregion
