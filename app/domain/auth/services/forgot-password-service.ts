import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import {
    InitiatePasswordResetResSchema,
    ResendPasswordResetOtpResSchema,
    VerifyPasswordResetOtpResSchema,
    type InitiatePasswordResetReq,
    type InitiatePasswordResetRes,
    type ResendPasswordResetOtpReq,
    type ResendPasswordResetOtpRes,
    type SetPasswordReq,
    type VerifyPasswordResetOtpReq,
    type VerifyPasswordResetOtpRes,
} from "../models/forgot-password-models";


// Endpoints
const initiatePasswordResetEndpoint = '/dev/api/auth/forget-password/initiate';
const resendPasswordResetOtpEndpoint = '/dev/api/auth/resend-otp';
const verifyPasswordResetOtpEndpoint = '/dev/api/auth/verify-otp';
const setPasswordEndpoint = '/dev/api/auth/set-password';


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
        return ResEither.error(parseApiError(error));
    }
}
//#endregion


//#region Resend Password Reset OTP
export async function resendPasswordResetOtp(
    req: ResendPasswordResetOtpReq
): Promise<ResEither<AppError, ResendPasswordResetOtpRes>> {
    try {
        const response = await api.client.post(resendPasswordResetOtpEndpoint, req);
        const data = ResendPasswordResetOtpResSchema.parse(response.data);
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


//#region Set Password
export async function setPassword(
    req: SetPasswordReq
): Promise<ResEither<AppError, void>> {
    try {
        await api.client.post(setPasswordEndpoint, req);
        return ResEither.data(undefined);
    } catch (error) {
        logger.error("Failed to set password:", error);
        return ResEither.error(parseApiError(error));
    }
}
//#endregion
