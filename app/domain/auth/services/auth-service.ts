import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { AUTH_COOKIE_EXPIRY_SECONDS, KEY_ACCESS_TOKEN, KEY_TOKEN_TYPE } from "@/domain/common/const/auth-const";
import { AuthToken } from "@/domain/common/models/auth-token";
import { CurrentUser } from "@/domain/common/models/current-user";
import { LoginRes } from "@/domain/common/models/login-res";
import { UserType } from "@/domain/common/models/user-type";
import { buildJsonFromCurrentUser, parseCurrentUser, parseLoginRes } from "@/domain/common/utils/current-user-helper";
import { patientLoginEndpoint, patientLogoutEndpoint, patientMeEndpoint, staffLoginEndpoint, staffLogoutEndpoint, staffMeEndpoint } from "@/features/shared/endpoints/common";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";
import Cookies from "js-cookie";
import type { LoginReq } from "../models/login-models";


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
        const currentUser = parseCurrentUser(response.data.user);
        return ResEither.data(currentUser);
    } catch (error) {
        logger.error("Me error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


// Saves the auth token and current user to cookies and local storage
export async function saveAuthDetails({ authToken, currentUser, rememberMe }: { authToken: AuthToken; currentUser: CurrentUser; rememberMe: boolean }): Promise<void> {
    const options: Cookies.CookieAttributes = { path: '/' };
    if (rememberMe) {
        // Set the cookie to expire in AUTH_COOKIE_EXPIRY_SECONDS or cookie expires when browser is closed
        options.expires = AUTH_COOKIE_EXPIRY_SECONDS;
    }
    Cookies.set(KEY_ACCESS_TOKEN, authToken.accessToken, options);
    Cookies.set(KEY_TOKEN_TYPE, authToken.type, options);
    localStorage.setItem("auth/user", JSON.stringify(buildJsonFromCurrentUser(currentUser)));
}

// Gets the auth token from cookies
export async function getAuthToken(): Promise<AuthToken | null> {
    const accessToken = Cookies.get(KEY_ACCESS_TOKEN);
    const type = Cookies.get(KEY_TOKEN_TYPE);
    if (accessToken && type) {
        return new AuthToken({ type, accessToken });
    }
    return null;
}

// Clears the auth token and current user from cookies and local storage
export async function clearSavedAuthDetails(): Promise<void> {
    Cookies.remove(KEY_ACCESS_TOKEN, { path: '/' });
    Cookies.remove(KEY_TOKEN_TYPE, { path: '/' });
    localStorage.removeItem("auth/user");
}

// Updates the auth token in cookies
export async function updateAuthTokenInStorage({ authToken }: { authToken: AuthToken }): Promise<void> {
    Cookies.set(KEY_ACCESS_TOKEN, authToken.accessToken, { path: '/' });
    Cookies.set(KEY_TOKEN_TYPE, authToken.type, { path: '/' });
}

// Gets the auth token and current user from cookies and local storage
export async function getSavedAuthDetails(): Promise<{ authToken: AuthToken; currentUser: CurrentUser } | null> {
    try {
        const authToken = await getAuthToken();
        const userJsonStr = localStorage.getItem("auth/user");
        let currentUser = null;
        if (userJsonStr) {
            const userJson = JSON.parse(userJsonStr);
            currentUser = parseCurrentUser(userJson);
        }
        if (authToken && currentUser) {
            return { authToken, currentUser };
        }
        return null;
    } catch (error) {
        logger.error("Failed to get saved auth details:", error);
        return null;
    }
}