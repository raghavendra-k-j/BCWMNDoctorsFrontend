import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import {
    EmailOtpResendReqSchema,
    EmailOtpResendResSchema,
    EmailOtpVerifyReqSchema,
    EmailOtpVerifyResSchema,
    EmailVerificationConfigSchema,
    EmailVerificationInitReqSchema,
    EmailVerificationInitResSchema,
    InitVerificationReqSchema,
    InitVerificationResSchema,
    PhoneVerificationConfigSchema,
    ResendVerificationOtpReqSchema,
    VerifyOtpReqSchema,
    VerifyOtpResSchema,
    type EmailOtpResendReq,
    type EmailOtpResendRes,
    type EmailOtpVerifyReq,
    type EmailOtpVerifyRes,
    type EmailVerificationConfig,
    type EmailVerificationInitReq,
    type EmailVerificationInitRes,
    type InitVerificationReq,
    type InitVerificationRes,
    type PhoneVerificationConfig,
    type ResendVerificationOtpReq,
    type VerifyOtpReq,
    type VerifyOtpRes
} from "@/domain/common/models/verification-models";
import { emailVerificationConfigEndpoint, initiateVerificationEndpoint, phoneVerificationConfigEndpoint, resendVerificationOtpEndpoint, verifyOtpEndpoint } from "@/features/shared/endpoints/identity-verification";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import { emailVerificationInitEndpoint, emailVerificationResendOtpEndpoint, emailVerificationVerifyOtpEndpoint } from "@/features/shared/endpoints/identity-verification";




//#region Phone Verification Configuration
export async function getPhoneVerificationConfig(): Promise<ResEither<AppError, PhoneVerificationConfig>> {
    try {
        const response = await api.client.get(phoneVerificationConfigEndpoint);
        const data = PhoneVerificationConfigSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to get phone verification config:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion


//#region Email Verification Configuration
export async function getEmailVerificationConfig(): Promise<ResEither<AppError, EmailVerificationConfig>> {
    try {
        const response = await api.client.get(emailVerificationConfigEndpoint);
        const data = EmailVerificationConfigSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to get email verification config:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion


//#region Initiate Verification
export async function initiateVerification(req: InitVerificationReq): Promise<ResEither<AppError, InitVerificationRes>> {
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


//#region Verify OTP
export async function verifyOtp(req: VerifyOtpReq): Promise<ResEither<AppError, VerifyOtpRes>> {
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


//#region Resend Verification OTP
export async function resendVerificationOtp(req: ResendVerificationOtpReq): Promise<ResEither<AppError, InitVerificationRes>> {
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

//#region Email Verification
export async function initEmailVerification(req: EmailVerificationInitReq): Promise<ResEither<AppError, EmailVerificationInitRes>> {
    try {
        const payload = EmailVerificationInitReqSchema.parse(req);
        const response = await api.client.post(emailVerificationInitEndpoint, payload);
        const data = EmailVerificationInitResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to initiate email verification:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function resendEmailOtp(req: EmailOtpResendReq): Promise<ResEither<AppError, EmailOtpResendRes>> {
    try {
        const payload = EmailOtpResendReqSchema.parse(req);
        const response = await api.client.post(emailVerificationResendOtpEndpoint, payload);
        const data = EmailOtpResendResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to resend email OTP:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function verifyEmailOtp(req: EmailOtpVerifyReq): Promise<ResEither<AppError, EmailOtpVerifyRes>> {
    try {
        const payload = EmailOtpVerifyReqSchema.parse(req);
        const response = await api.client.post(emailVerificationVerifyOtpEndpoint, payload);
        const data = EmailOtpVerifyResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to verify email OTP:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion