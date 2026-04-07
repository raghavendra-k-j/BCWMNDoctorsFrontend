import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { ApiError } from "@/infra/api/api-error";
import {
    AUTH_COOKIE_EXPIRY_SECONDS,
    KEY_ACCESS_TOKEN,
    KEY_TOKEN_TYPE,
    KEY_USER_TYPE,
} from "@/domain/common/const/auth-const";
import { AuthToken } from "@/domain/common/models/auth-token";
import { CurrentUser } from "@/domain/common/models/current-user";
import { LoginRes } from "@/domain/common/models/login-res";
import { SavedAuthToken } from "@/domain/common/models/saved-auth-token";
import { UserType } from "@/domain/common/models/user-type";
import {
    parseCurrentUser,
    parseLoginRes,
} from "@/domain/common/utils/current-user-helper";
import {
    authLoginEndpoint,
    authLogoutEndpoint,
    authMeEndpoint,
    authPreflightEndpoint,
    checkAccountEndpoint,
    completeAccountSetupEndpoint,
    getAccountSetupDataEndpoint,
    getUserOnboardingStatusEndpoint,
    patientChangePasswordEndpoint,
    patientTokenLoginEndpoint,
    staffChangePasswordEndpoint,
    staffTokenLoginEndpoint,
    initiateAccountSetupEndpoint,
    initiateAccountSetupVerificationEndpoint,
    resendAccountSetupOtpEndpoint,
    verifyAccountSetupOtpEndpoint,
    skipAccountSetupVerificationEndpoint,
    getAccountSetupStateEndpoint,
    setAccountSetupPasswordEndpoint,
    setupDoctorProfileEndpoint,
    getDoctorProfilePrefillEndpoint
} from "@/features/shared/endpoints/common";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import Cookies from "js-cookie";
import {
    AccountSetupDataSchema,
    type AccountSetupData,
    type AccountSetupReq,
    InitiateAccountSetupReqSchema,
    type InitiateAccountSetupReq,
    InitiateAccountSetupVerificationReqSchema,
    type InitiateAccountSetupVerificationReq,
    ResendAccountSetupOtpReqSchema,
    type ResendAccountSetupOtpReq,
    VerifyAccountSetupOtpReqSchema,
    type VerifyAccountSetupOtpReq,
    SkipAccountSetupVerificationReqSchema,
    type SkipAccountSetupVerificationReq,
    SetAccountSetupPasswordReqSchema,
    type SetAccountSetupPasswordReq,
    SetupDoctorProfileReqSchema,
    type SetupDoctorProfileReq,
    DoctorProfilePrefillResSchema,
    type DoctorProfilePrefillRes,
    AccountSetupStateResSchema,
    type AccountSetupStateRes,
} from "../models/account-setup-models";
import { AccountSetupStateSchema, type AccountSetupState } from "../models/account-setup-state";
import type { ChangePasswordReq } from "../models/change-password-models";
import {
    AuthPreflightReqSchema,
    AuthPreflightResSchema,
    CheckAccountResSchema,
    type AuthPreflightReq,
    type AuthPreflightRes,
    type CheckAccountReq,
    type CheckAccountRes,
    type LoginReq,
    type TokenLoginReq,
} from "../models/login-models";
import {
    parseUserOnboardingStatus,
    type UserOnboardingStatus,
} from "../models/user-onboarding-status";


//#region Auth Preflight
export async function authPreflight(req: AuthPreflightReq): Promise<ResEither<AppError, AuthPreflightRes | null>> {
    try {
        const parsedReq = AuthPreflightReqSchema.parse(req);
        const endpoint = authPreflightEndpoint(
            parsedReq.facilityId,
            parsedReq.userType,
            parsedReq.identifier,
        );
        const response = await api.client.get(endpoint);
        const data = AuthPreflightResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Auth preflight error:", error);
        const appError = parseApiError(error);
        if (appError instanceof ApiError && appError.statusCode === 404) {
            return ResEither.data(null);
        }
        return ResEither.error(appError);
    }
}
//#endregion



//#region Login
export async function login(req: LoginReq): Promise<ResEither<AppError, LoginRes>> {
    try {
        const response = await api.client.post(authLoginEndpoint, req);
        const loginRes = parseLoginRes(response.data);
        return ResEither.data(loginRes);
    } catch (error) {
        logger.error("Login error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion


//#region Logout
export async function logout(): Promise<ResEither<AppError, void>> {
    try {
        await api.client.post(authLogoutEndpoint);
        return ResEither.data(undefined);
    } catch (error) {
        logger.error("Logout error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion

//#region Me
export async function me({ signal }: { signal?: AbortSignal; }): Promise<ResEither<AppError, CurrentUser>> {
    try {
        const response = await api.client.get(authMeEndpoint, { signal: signal });
        const data = response.data as any;
        const userJson = data && (data.user ?? data);
        const currentUser = parseCurrentUser(userJson);
        return ResEither.data(currentUser);
    } catch (error) {
        logger.error("Me error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion


//#region Check Account
export async function checkAccount({
    userType,
    req,
}: {
    userType: UserType;
    req: CheckAccountReq;
}): Promise<ResEither<AppError, CheckAccountRes>> {
    try {
        const response = await api.client.post(checkAccountEndpoint, req);
        const data = CheckAccountResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Check account error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion



//#region Token Login
export async function loginWithToken({ userType, req }: { userType: UserType; req: TokenLoginReq; }): Promise<ResEither<AppError, LoginRes>> {
    try {
        let endpoint = staffTokenLoginEndpoint;
        if (userType.isPatient) {
            endpoint = patientTokenLoginEndpoint;
        } else if (userType.isStaff) {
            endpoint = staffTokenLoginEndpoint;
        } else {
            throw new Error(`Unsupported user type: ${userType}`);
        }
        const response = await api.client.post(endpoint, req);
        const loginRes = parseLoginRes(response.data);
        return ResEither.data(loginRes);
    } catch (error) {
        logger.error("Token login error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion


//#region Save Auth Details
export async function saveAuthDetails({
    authToken,
    userType,
    rememberMe,
}: {
    authToken: AuthToken;
    userType: UserType;
    rememberMe: boolean;
}): Promise<void> {
    const options: Cookies.CookieAttributes = { path: "/" };
    if (rememberMe) {
        // Set the cookie to expire in AUTH_COOKIE_EXPIRY_SECONDS or cookie expires when browser is closed
        options.expires = AUTH_COOKIE_EXPIRY_SECONDS;
    }
    Cookies.set(KEY_ACCESS_TOKEN, authToken.accessToken, options);
    Cookies.set(KEY_TOKEN_TYPE, authToken.type, options);
    Cookies.set(KEY_USER_TYPE, userType.value, options);
}

export async function getSavedAuthToken(): Promise<SavedAuthToken | null> {
    const accessToken = Cookies.get(KEY_ACCESS_TOKEN);
    const type = Cookies.get(KEY_TOKEN_TYPE);
    const userTypeValue = Cookies.get(KEY_USER_TYPE);

    if (accessToken && type && userTypeValue) {
        const authToken = new AuthToken({ type, accessToken });
        const userType = UserType.requireFromValue(userTypeValue);
        if (userType) {
            return new SavedAuthToken({ authToken, userType });
        }
    }
    return null;
}

export async function clearSavedAuthDetails(): Promise<void> {
    Cookies.remove(KEY_ACCESS_TOKEN, { path: "/" });
    Cookies.remove(KEY_TOKEN_TYPE, { path: "/" });
    Cookies.remove(KEY_USER_TYPE, { path: "/" });
}
//#endregion

//#region Get Account Setup Data
export async function getAccountSetupData({
    token,
    facilityId,
}: {
    token: string;
    facilityId: number;
}): Promise<ResEither<AppError, AccountSetupData>> {
    try {
        const response = await api.client.get(
            getAccountSetupDataEndpoint(token, facilityId),
        );
        const data = AccountSetupDataSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to get account setup data:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion

//#region Complete Account Setup
export async function completeAccountSetup({
    req,
}: {
    req: AccountSetupReq;
}): Promise<ResEither<AppError, LoginRes>> {
    try {
        const response = await api.client.post(completeAccountSetupEndpoint, req);
        const data = response.data;
        const userType = UserType.requireFromValue(data.userType);
        const nestedLoginRes = userType.isStaff
            ? data.staffLoginRes
            : data.patientLoginRes;
        if (!nestedLoginRes) {
            throw new Error(
                `Missing login response for user type: ${userType.value}`,
            );
        }
        const loginRes = parseLoginRes(nestedLoginRes);
        return ResEither.data(loginRes);
    } catch (error) {
        logger.error("Failed to complete account setup:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion

//#region getUserOnboardingStatus
export async function getUserOnboardingStatus({
    signal,
}: { signal?: AbortSignal } = {}): Promise<
    ResEither<AppError, UserOnboardingStatus>
> {
    try {
        const response = await api.client.get(getUserOnboardingStatusEndpoint, {
            signal: signal,
        });
        const data = parseUserOnboardingStatus(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to get user onboarding status:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion

//#region Change Password
export async function changePassword({
    userType,
    req,
}: {
    userType: UserType;
    req: ChangePasswordReq;
}): Promise<ResEither<AppError, void>> {
    try {
        let endpoint = staffChangePasswordEndpoint;
        if (userType.isPatient) {
            endpoint = patientChangePasswordEndpoint;
        } else if (userType.isStaff) {
            endpoint = staffChangePasswordEndpoint;
        } else {
            throw new Error(`Unsupported user type: ${userType}`);
        }
        await api.client.post(endpoint, req);
        return ResEither.data(undefined);
    } catch (error) {
        logger.error("Change password error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
//#endregion


//#region Multi-Step Account Setup
export async function initiateAccountSetup(req: InitiateAccountSetupReq): Promise<ResEither<AppError, AccountSetupStateRes>> {
    try {
        const parsedReq = InitiateAccountSetupReqSchema.parse(req);
        const response = await api.client.post(initiateAccountSetupEndpoint, parsedReq);
        const data = AccountSetupStateResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to initiate account setup:", error);
        return ResEither.error(parseApiError(error));
    }
}

export async function initiateAccountSetupVerification(req: InitiateAccountSetupVerificationReq): Promise<ResEither<AppError, AccountSetupStateRes>> {
    try {
        const parsedReq = InitiateAccountSetupVerificationReqSchema.parse(req);
        const response = await api.client.post(initiateAccountSetupVerificationEndpoint, parsedReq);
        const data = AccountSetupStateResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to initiate account setup verification:", error);
        return ResEither.error(parseApiError(error));
    }
}

export async function resendAccountSetupOtp(req: ResendAccountSetupOtpReq): Promise<ResEither<AppError, AccountSetupStateRes>> {
    try {
        const parsedReq = ResendAccountSetupOtpReqSchema.parse(req);
        const response = await api.client.post(resendAccountSetupOtpEndpoint, parsedReq);
        const data = AccountSetupStateResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to resend account setup OTP:", error);
        return ResEither.error(parseApiError(error));
    }
}

export async function verifyAccountSetupOtp(req: VerifyAccountSetupOtpReq): Promise<ResEither<AppError, AccountSetupStateRes>> {
    try {
        const parsedReq = VerifyAccountSetupOtpReqSchema.parse(req);
        const response = await api.client.post(verifyAccountSetupOtpEndpoint, parsedReq);
        const data = AccountSetupStateResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to verify account setup OTP:", error);
        return ResEither.error(parseApiError(error));
    }
}

export async function skipAccountSetupVerification(req: SkipAccountSetupVerificationReq): Promise<ResEither<AppError, AccountSetupStateRes>> {
    try {
        const parsedReq = SkipAccountSetupVerificationReqSchema.parse(req);
        const response = await api.client.post(skipAccountSetupVerificationEndpoint, parsedReq);
        const data = AccountSetupStateResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to skip account setup verification:", error);
        return ResEither.error(parseApiError(error));
    }
}

export async function getAccountSetupState(accountSetupId: string): Promise<ResEither<AppError, AccountSetupStateRes>> {
    try {
        const response = await api.client.get(getAccountSetupStateEndpoint(accountSetupId));
        const data = AccountSetupStateResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to get account setup state:", error);
        return ResEither.error(parseApiError(error));
    }
}

export async function setAccountSetupPassword(accountSetupId: string, req: SetAccountSetupPasswordReq): Promise<ResEither<AppError, AccountSetupStateRes>> {
    try {
        const parsedReq = SetAccountSetupPasswordReqSchema.parse(req);
        const response = await api.client.post(setAccountSetupPasswordEndpoint(accountSetupId), parsedReq);
        const data = AccountSetupStateResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to set account setup password:", error);
        return ResEither.error(parseApiError(error));
    }
}

export async function setupDoctorProfile(accountSetupId: string, req: SetupDoctorProfileReq): Promise<ResEither<AppError, AccountSetupStateRes>> {
    try {
        const parsedReq = SetupDoctorProfileReqSchema.parse(req);
        const formData = new FormData();
        formData.append("qualification", parsedReq.qualification);
        formData.append("speciality", parsedReq.speciality);
        formData.append("registrationNo", parsedReq.registrationNo);
        formData.append("careerStartDate", parsedReq.careerStartDate);
        if (parsedReq.registrationCertificate) {
            formData.append("registrationCertificate", parsedReq.registrationCertificate);
        }
        if (parsedReq.digitalSignature) {
            formData.append("digitalSignature", parsedReq.digitalSignature);
        }

        const response = await api.client.post(setupDoctorProfileEndpoint(accountSetupId), formData, {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        });
        const data = AccountSetupStateResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to setup doctor profile:", error);
        return ResEither.error(parseApiError(error));
    }
}

export async function getDoctorProfilePrefill(accountSetupId: string): Promise<ResEither<AppError, DoctorProfilePrefillRes>> {
    try {
        const response = await api.client.get(getDoctorProfilePrefillEndpoint(accountSetupId));
        const data = DoctorProfilePrefillResSchema.parse(response.data);
        return ResEither.data(data);
    } catch (error) {
        logger.error("Failed to get doctor profile prefill:", error);
        return ResEither.error(parseApiError(error));
    }
}
//#endregion
