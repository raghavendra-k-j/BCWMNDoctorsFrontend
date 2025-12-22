import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { AUTH_COOKIE_EXPIRY_SECONDS, KEY_ACCESS_TOKEN, KEY_TOKEN_TYPE, KEY_USER_TYPE } from "@/domain/common/const/auth-const";
import { AuthToken } from "@/domain/common/models/auth-token";
import { CurrentUser } from "@/domain/common/models/current-user";
import { LoginRes } from "@/domain/common/models/login-res";
import { SavedAuthToken } from "@/domain/common/models/saved-auth-token";
import { UserType } from "@/domain/common/models/user-type";
import { parseCurrentUser, parseLoginRes } from "@/domain/common/utils/current-user-helper";
import {
    completeAccountSetupEndpoint,
    confirmEmailVerificationEndpoint,
    confirmPhoneVerificationEndpoint,
    getAccountSetupDataEndpoint,
    getUserOnboardingStatusEndpoint,
    initiateEmailVerificationEndpoint,
    initiatePasswordResetEndpoint,
    initiatePhoneVerificationEndpoint,
    patientLoginEndpoint,
    patientLogoutEndpoint,
    patientMeEndpoint,
    resendPasswordResetOtpEndpoint,
    resetPasswordEndpoint,
    staffLoginEndpoint,
    staffLogoutEndpoint,
    staffMeEndpoint,
    verifyPasswordResetOtpEndpoint
} from "@/features/shared/endpoints/common";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import Cookies from "js-cookie";
import { AccountSetupDataSchema, type AccountSetupData, type AccountSetupReq } from "../models/account-setup-models";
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
import type { LoginReq } from "../models/login-models";
import {
    ConfirmVerificationResSchema,
    InitiateVerificationResSchema,
    UserOnboardingStatusSchema,
    type ConfirmEmailVerificationReq,
    type ConfirmPhoneVerificationReq,
    type ConfirmVerificationRes,
    type InitiateEmailVerificationReq,
    type InitiatePhoneVerificationReq,
    type InitiateVerificationRes,
    type UserOnboardingStatus
} from "../models/verification-models";


// Handles login for both staff and patient
export async function login({ userType, req }: { userType: UserType; req: LoginReq }): Promise<ResEither<AppError, LoginRes>> {
    try {
        let endpoint = staffLoginEndpoint;
        if (userType.isPatient) {
            endpoint = patientLoginEndpoint;
        } else if (userType.isStaff) {
            endpoint = staffLoginEndpoint;
        } else {
            throw new Error(`Unsupported user type: ${userType}`);
        }
        const response = await api.client.post(endpoint, req);
        const loginRes = parseLoginRes(response.data);
        return ResEither.data(loginRes);
    } catch (error) {
        logger.error("Login error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Handles logout for both staff and patient
export async function logout({ userType }: { userType: UserType }): Promise<ResEither<AppError, void>> {
    try {
        let endpoint = staffLogoutEndpoint;
        if (userType.isPatient) {
            endpoint = patientLogoutEndpoint;
        }
        else if (userType.isStaff) {
            endpoint = staffLogoutEndpoint;
        }
        else {
            throw new Error(`Unsupported user type: ${userType}`);
        }
        await api.client.post(endpoint);
        return ResEither.data(undefined);
    } catch (error) {
        logger.error("Logout error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


// Handles me for both staff and patient
export async function me({ userType }: { userType: UserType }): Promise<ResEither<AppError, CurrentUser>> {
    try {
        let endpoint = staffMeEndpoint;
        if (userType.isPatient) {
            endpoint = patientMeEndpoint;
        }
        else if (userType.isStaff) {
            endpoint = staffMeEndpoint;
        }
        else {
            throw new Error(`Unsupported user type: ${userType}`);
        }
        const response = await api.client.get(endpoint);
        const currentUser = parseCurrentUser(response.data);
        return ResEither.data(currentUser);
    } catch (error) {
        logger.error("Me error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


// Saves the auth token and user type to cookies
export async function saveAuthDetails({ authToken, userType, rememberMe }: { authToken: AuthToken; userType: UserType; rememberMe: boolean }): Promise<void> {
    const options: Cookies.CookieAttributes = { path: '/' };
    if (rememberMe) {
        // Set the cookie to expire in AUTH_COOKIE_EXPIRY_SECONDS or cookie expires when browser is closed
        options.expires = AUTH_COOKIE_EXPIRY_SECONDS;
    }
    Cookies.set(KEY_ACCESS_TOKEN, authToken.accessToken, options);
    Cookies.set(KEY_TOKEN_TYPE, authToken.type, options);
    Cookies.set(KEY_USER_TYPE, userType.value, options);
}


// Gets the saved auth token along with user type from cookies
export async function getSavedAuthToken(): Promise<SavedAuthToken | null> {
    const accessToken = Cookies.get(KEY_ACCESS_TOKEN);
    const type = Cookies.get(KEY_TOKEN_TYPE);
    const userTypeValue = Cookies.get(KEY_USER_TYPE);

    if (accessToken && type && userTypeValue) {
        const authToken = new AuthToken({ type, accessToken });
        const userType = UserType.fromValue(userTypeValue);
        if (userType) {
            return new SavedAuthToken({ authToken, userType });
        }
    }
    return null;
}

// Clears the auth token and user type from cookies
export async function clearSavedAuthDetails(): Promise<void> {
    Cookies.remove(KEY_ACCESS_TOKEN, { path: '/' });
    Cookies.remove(KEY_TOKEN_TYPE, { path: '/' });
    Cookies.remove(KEY_USER_TYPE, { path: '/' });
}


// Gets the account setup token data
export async function getAccountSetupData({ token, facilityId }: { token: string; facilityId: number }): Promise<ResEither<AppError, AccountSetupData>> {
    try {
        const response = await api.client.get(getAccountSetupDataEndpoint(token, facilityId));
        const data = AccountSetupDataSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to get account setup data:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function completeAccountSetup({ req }: { req: AccountSetupReq }): Promise<ResEither<AppError, LoginRes>> {
    try {
        const response = await api.client.post(completeAccountSetupEndpoint, req);
        const data = response.data;
        const userType = UserType.fromValue(data.userType);
        const nestedLoginRes = userType.isStaff ? data.staffLoginRes : data.patientLoginRes;
        if (!nestedLoginRes) {
            throw new Error(`Missing login response for user type: ${userType.value}`);
        }
        const loginRes = parseLoginRes(nestedLoginRes);
        return ResEither.data(loginRes);
    }
    catch (error) {
        logger.error("Failed to complete account setup:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// ============================================================================
// Identity Verification Services
// ============================================================================

// Initiates email verification by sending OTP to user's registered email
export async function initiateEmailVerification(
    req: InitiateEmailVerificationReq
): Promise<ResEither<AppError, InitiateVerificationRes>> {
    try {
        const response = await api.client.post(initiateEmailVerificationEndpoint, req);
        const data = InitiateVerificationResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to initiate email verification:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Confirms email verification with the OTP code
export async function confirmEmailVerification(
    req: ConfirmEmailVerificationReq
): Promise<ResEither<AppError, ConfirmVerificationRes>> {
    try {
        const response = await api.client.post(confirmEmailVerificationEndpoint, req);
        const data = ConfirmVerificationResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to confirm email verification:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Initiates phone verification by sending OTP via SMS or WhatsApp
export async function initiatePhoneVerification(
    req: InitiatePhoneVerificationReq
): Promise<ResEither<AppError, InitiateVerificationRes>> {
    try {
        const response = await api.client.post(initiatePhoneVerificationEndpoint, req);
        const data = InitiateVerificationResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to initiate phone verification:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Confirms phone verification with the OTP code
export async function confirmPhoneVerification(
    req: ConfirmPhoneVerificationReq
): Promise<ResEither<AppError, ConfirmVerificationRes>> {
    try {
        const response = await api.client.post(confirmPhoneVerificationEndpoint, req);
        const data = ConfirmVerificationResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to confirm phone verification:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

//#region getUserOnboardingStatus
export async function getUserOnboardingStatus(): Promise<ResEither<AppError, UserOnboardingStatus>> {
    try {
        const response = await api.client.get(getUserOnboardingStatusEndpoint);
        const data = UserOnboardingStatusSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to get onboarding status:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion

// ============================================================================
// Password Reset Services
// ============================================================================

// Initiates password reset process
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

// Resends password reset OTP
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

// Verifies password reset OTP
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

// Resets the password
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
