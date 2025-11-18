import { AppError } from "@/core/error/app-error";
import { parseApiError } from "@/infra/api/api-error-utils";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { AUTH_COOKIE_EXPIRY_SECONDS, KEY_ACCESS_TOKEN, KEY_TOKEN_TYPE } from "@/domain/common/const/auth-const";
import { AuthToken } from "@/domain/common/models/auth-token";
import { CurrentUser } from "@/domain/common/models/current-user";
import { LoginRes } from "@/domain/common/models/login-res";
import { buildJsonFromCurrentUser, parseCurrentUser, parseLoginRes } from "@/domain/common/utils/current-user-helper";
import { staffLoginEndpoint, staffLogoutEndpoint, staffMeEndpoint } from "@/features/shared/endpoints/common";
import { api } from "@/infra/api/api";
import Cookies from "js-cookie";
import type { LoginReq } from "../models/login-models";

export async function login(req: LoginReq): Promise<ResEither<AppError, LoginRes>> {
    try {
        const response = await api.client.post(staffLoginEndpoint, req);
        const loginRes = parseLoginRes(response.data);
        return ResEither.data(loginRes);
    } catch (error) {
        logger.error("Login error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function logout(): Promise<ResEither<AppError, void>> {
    try {
        await api.client.post(staffLogoutEndpoint);
        return ResEither.data(undefined);
    } catch (error) {
        logger.error("Logout error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function me(): Promise<ResEither<AppError, CurrentUser>> {
    try {
        const response = await api.client.get(staffMeEndpoint);
        const currentUser = parseCurrentUser(response.data.user);
        return ResEither.data(currentUser);
    } catch (error) {
        logger.error("Me error:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

export async function saveAuthDetails({ authToken, currentUser, rememberMe }: { authToken: AuthToken; currentUser: CurrentUser; rememberMe: boolean }): Promise<void> {
    const options: Cookies.CookieAttributes = { path: '/' };
    if (rememberMe) {
        options.expires = AUTH_COOKIE_EXPIRY_SECONDS;
    }
    Cookies.set(KEY_ACCESS_TOKEN, authToken.accessToken, options);
    Cookies.set(KEY_TOKEN_TYPE, authToken.type, options);
    localStorage.setItem("auth/user", JSON.stringify(buildJsonFromCurrentUser(currentUser)));
}

export async function getAuthToken(): Promise<AuthToken | null> {
    const accessToken = Cookies.get(KEY_ACCESS_TOKEN);
    const type = Cookies.get(KEY_TOKEN_TYPE);
    if (accessToken && type) {
        return new AuthToken({ type, accessToken });
    }
    return null;
}

export async function clearSavedAuthDetails(): Promise<void> {
    Cookies.remove(KEY_ACCESS_TOKEN, { path: '/' });
    Cookies.remove(KEY_TOKEN_TYPE, { path: '/' });
    localStorage.removeItem("auth/user");
}

export async function updateAuthTokenInStorage({ authToken }: { authToken: AuthToken }): Promise<void> {
    Cookies.set(KEY_ACCESS_TOKEN, authToken.accessToken, { path: '/' });
    Cookies.set(KEY_TOKEN_TYPE, authToken.type, { path: '/' });
}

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