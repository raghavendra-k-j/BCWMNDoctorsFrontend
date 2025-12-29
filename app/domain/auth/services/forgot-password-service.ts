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


//#region Initiate Password Reset
export async function initiatePasswordReset(
    req: InitiatePasswordResetReq
): Promise<ResEither<AppError, InitiatePasswordResetRes>> {
    try {
        const response = await api.client.post(initiatePasswordResetEndpoint, req);
        const data = InitiatePasswordResetResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to initiate password reset:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion

//#region Resend Password Reset OTP
export async function resendPasswordResetOtp(
    req: ResendPasswordResetOtpReq
): Promise<ResEither<AppError, InitiatePasswordResetRes>> {
    try {
        const response = await api.client.post(resendPasswordResetOtpEndpoint, req);
        const data = InitiatePasswordResetResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to resend password reset OTP:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion

//#region Verify Password Reset OTP
export async function verifyPasswordResetOtp(
    req: VerifyPasswordResetOtpReq
): Promise<ResEither<AppError, VerifyPasswordResetOtpRes>> {
    try {
        const response = await api.client.post(verifyPasswordResetOtpEndpoint, req);
        const data = VerifyPasswordResetOtpResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to verify password reset OTP:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion

//#region Reset Password
export async function resetPassword(
    req: ResetPasswordReq
): Promise<ResEither<AppError, void>> {
    try {
        await api.client.post(resetPasswordEndpoint, req);
        return ResEither.data(undefined);
    } catch (error) {
        logger.error("Failed to reset password:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion
