import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import {
    InitiatePasswordResetResSchema,
    VerifyPasswordResetOtpResSchema,
    type InitiatePasswordResetReq,
    type InitiatePasswordResetRes,
    type ResendPasswordResetOtpReq,
    type ResetPasswordReq,
    type VerifyPasswordResetOtpReq,
    type VerifyPasswordResetOtpRes
} from "../models/forgot-password-models";


// Endpoints
const initiatePasswordResetEndpoint = '/dev/api/password-reset/initiate';
const resendPasswordResetOtpEndpoint = '/dev/api/password-reset/resend';
const verifyPasswordResetOtpEndpoint = '/dev/api/password-reset/verify-otp';
const resetPasswordEndpoint = '/dev/api/password-reset/reset';


// TODO: Set USE_MOCK = false and remove mock helpers when real endpoints are ready.
const USE_MOCK = true;
const MOCK_OTP = "123456";
const MOCK_VERIFICATION_ID = 1001;
const mockDelay = (ms = 800) => new Promise(res => setTimeout(res, ms));
const maskEmail = (email: string) => `${email[0]}***@${email.split("@")[1]}`;
const maskPhone = (phone: string) => phone.slice(0, -4).replace(/\d/g, "*") + phone.slice(-4);


//#region Initiate Password Reset
export async function initiatePasswordReset(
    req: InitiatePasswordResetReq
): Promise<ResEither<AppError, InitiatePasswordResetRes>> {
    if (USE_MOCK) {
        await mockDelay();
        return ResEither.data({
            verificationId: MOCK_VERIFICATION_ID,
            maskedIdentifier: req.email ? maskEmail(req.email) : maskPhone(req.phone!),
            channel: req.email ? "EMAIL" : (req.otpChannel as "SMS" | "WHATSAPP") ?? "SMS",
        });
    }

    try {
        const response = await api.client.post(initiatePasswordResetEndpoint, req);
        const data = InitiatePasswordResetResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to initiate password reset:", error);
        return ResEither.error(parseApiError(error));
    }
}
//#endregion

//#region Resend Password Reset OTP
export async function resendPasswordResetOtp(
    req: ResendPasswordResetOtpReq
): Promise<ResEither<AppError, InitiatePasswordResetRes>> {
    if (USE_MOCK) {
        await mockDelay(600);
        return ResEither.data({
            verificationId: req.verificationId,
            maskedIdentifier: "m***@example.com",
            channel: (req.newChannel as "SMS" | "WHATSAPP") ?? "SMS",
        });
    }

    try {
        const response = await api.client.post(resendPasswordResetOtpEndpoint, req);
        const data = InitiatePasswordResetResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to resend password reset OTP:", error);
        return ResEither.error(parseApiError(error));
    }
}
//#endregion

//#region Verify Password Reset OTP
export async function verifyPasswordResetOtp(
    req: VerifyPasswordResetOtpReq
): Promise<ResEither<AppError, VerifyPasswordResetOtpRes>> {
    if (USE_MOCK) {
        await mockDelay();
        if (req.code !== MOCK_OTP) {
            return ResEither.error(new AppError({ message: `Invalid OTP. Use ${MOCK_OTP} to test.`, description: null }));
        }
        return ResEither.data({ verificationId: req.verificationId, success: true });
    }

    try {
        const response = await api.client.post(verifyPasswordResetOtpEndpoint, req);
        const data = VerifyPasswordResetOtpResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to verify password reset OTP:", error);
        return ResEither.error(parseApiError(error));
    }
}
//#endregion

//#region Reset Password
export async function resetPassword(
    req: ResetPasswordReq
): Promise<ResEither<AppError, void>> {
    if (USE_MOCK) {
        await mockDelay();
        return ResEither.data(undefined);
    }

    try {
        await api.client.post(resetPasswordEndpoint, req);
        return ResEither.data(undefined);
    } catch (error) {
        logger.error("Failed to reset password:", error);
        return ResEither.error(parseApiError(error));
    }
}
//#endregion
