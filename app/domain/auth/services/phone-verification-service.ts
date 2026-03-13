import type { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import {
    InitiateMobileVerificationResSchema,
    ResendMobileOtpResSchema,
    VerifyMobileOtpResSchema,
    type InitiateMobileVerificationReq,
    type InitiateMobileVerificationRes,
    type ResendMobileOtpReq,
    type ResendMobileOtpRes,
    type VerifyMobileOtpReq,
    type VerifyMobileOtpRes,
} from "@/domain/auth/models/phone-verification-models";
import { initiateMobileVerificationEndpoint, resendMobileOtpEndpoint, verifyMobileOtpEndpoint } from "@/features/shared/endpoints/identity-verification";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";

//#region Initiate Mobile Verification
export async function initiateMobileVerification(
    req: InitiateMobileVerificationReq
): Promise<ResEither<AppError, InitiateMobileVerificationRes>> {
    try {
        const response = await api.client.post(initiateMobileVerificationEndpoint, req);
        const data = InitiateMobileVerificationResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to initiate mobile verification:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion


//#region Resend Mobile OTP
export async function resendMobileOtp(
    req: ResendMobileOtpReq
): Promise<ResEither<AppError, ResendMobileOtpRes>> {
    try {
        const response = await api.client.post(resendMobileOtpEndpoint, req);
        const data = ResendMobileOtpResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to resend mobile OTP:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion


//#region Verify Mobile OTP
export async function verifyMobileOtp(
    req: VerifyMobileOtpReq
): Promise<ResEither<AppError, VerifyMobileOtpRes>> {
    try {
        const response = await api.client.post(verifyMobileOtpEndpoint, req);
        const data = VerifyMobileOtpResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to verify mobile OTP:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion
