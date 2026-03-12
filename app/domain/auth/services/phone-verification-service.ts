import type { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import {
    InitiateMobileVerificationResSchema,
    VerifyMobileOtpResSchema,
    type InitiateMobileVerificationReq,
    type InitiateMobileVerificationRes,
    type VerifyMobileOtpReq,
    type VerifyMobileOtpRes,
} from "@/domain/auth/models/phone-verification-models";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";

const initiateMobileVerificationEndpoint = '/dev/api/verify/mobile/initiate';
const verifyMobileOtpEndpoint = '/dev/api/auth/verify-otp';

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
