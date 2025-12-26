import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import {
    InitVerificationReqSchema,
    InitVerificationResSchema,
    ResendVerificationOtpReqSchema,
    VerifyOtpReqSchema,
    VerifyOtpResSchema,
    type InitVerificationReq,
    type InitVerificationRes,
    type ResendVerificationOtpReq,
    type VerifyOtpReq,
    type VerifyOtpRes
} from "@/domain/common/models/identity-verification-models";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";


// Endpoints
const initiateVerificationEndpoint = '/dev/api/verification/initiate';
const resendVerificationOtpEndpoint = '/dev/api/verification/resend';
const verifyOtpEndpoint = '/dev/api/verification/verify-otp';


//#region Initiate Verification
export async function initiateVerification(
    req: InitVerificationReq
): Promise<ResEither<AppError, InitVerificationRes>> {
    try {
        const payload = InitVerificationReqSchema.parse(req);
        const response = await api.client.post(initiateVerificationEndpoint, payload);
        const data = InitVerificationResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to initiate verification:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion

//#region Resend Verification OTP
export async function resendVerificationOtp(
    req: ResendVerificationOtpReq
): Promise<ResEither<AppError, InitVerificationRes>> {
    try {
        const payload = ResendVerificationOtpReqSchema.parse(req);
        const response = await api.client.post(resendVerificationOtpEndpoint, payload);
        const data = InitVerificationResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to resend verification OTP:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion

//#region Verify OTP
export async function verifyOtp(
    req: VerifyOtpReq
): Promise<ResEither<AppError, VerifyOtpRes>> {
    try {
        const payload = VerifyOtpReqSchema.parse(req);
        const response = await api.client.post(verifyOtpEndpoint, payload);
        const data = VerifyOtpResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to verify OTP:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion
