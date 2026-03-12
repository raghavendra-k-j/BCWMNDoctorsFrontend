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
