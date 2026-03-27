import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import {
    Initiate2faResSchema,
    MessageResSchema,
    Verify2faOtpResSchema,
    type Initiate2faReq,
    type Initiate2faRes,
    type MessageRes,
    type Resend2faOtpReq,
    type Verify2faOtpReq,
    type Verify2faOtpRes,
} from "../models/two-fa-models";

// Endpoints
const initiate2faEndpoint = '/dev/api/verify/2fa/initiate';
const verify2faOtpEndpoint = '/dev/api/auth/verify-otp';
const resend2faOtpEndpoint = '/dev/api/auth/resend-otp';


//#region Initiate 2FA
export async function initiate2fa(
    req: Initiate2faReq
): Promise<ResEither<AppError, Initiate2faRes>> {
    try {
        const response = await api.client.post(initiate2faEndpoint, req);
        const data = Initiate2faResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to initiate 2FA:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion

//#region Verify 2FA OTP
export async function verify2faOtp(
    req: Verify2faOtpReq
): Promise<ResEither<AppError, Verify2faOtpRes>> {
    try {
        const response = await api.client.post(verify2faOtpEndpoint, req);
        const data = Verify2faOtpResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to verify 2FA OTP:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion

//#region Resend 2FA OTP
export async function resend2faOtp(
    req: Resend2faOtpReq
): Promise<ResEither<AppError, MessageRes>> {
    try {
        const response = await api.client.post(resend2faOtpEndpoint, req);
        const data = MessageResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to resend 2FA OTP:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion
