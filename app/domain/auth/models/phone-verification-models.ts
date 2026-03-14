import { z } from "zod";

//#region Initiate Mobile Verification
export interface InitiateMobileVerificationReq {
    recipient: string;
    channelType: string;
    userType: string;
}

export const InitiateMobileVerificationResSchema = z.object({
    otpSessionId: z.string(),
});

export type InitiateMobileVerificationRes = z.infer<typeof InitiateMobileVerificationResSchema>;
//#endregion


//#region Resend Mobile OTP
export interface ResendMobileOtpReq {
    otpSessionId: string;
}

export const ResendMobileOtpResSchema = z.object({
    otpSessionId: z.string().optional(),
    message: z.string().optional(),
});

export type ResendMobileOtpRes = z.infer<typeof ResendMobileOtpResSchema>;
//#endregion


//#region Verify Mobile OTP
export interface VerifyMobileOtpReq {
    otpSessionId: string;
    otp: number;
}

export const VerifyMobileOtpResSchema = z.object({
    message: z.string(),
});

export type VerifyMobileOtpRes = z.infer<typeof VerifyMobileOtpResSchema>;
//#endregion
