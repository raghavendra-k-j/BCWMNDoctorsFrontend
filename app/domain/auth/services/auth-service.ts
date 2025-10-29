import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { AUTH_COOKIE_EXPIRY_SECONDS, KEY_ACCESS_TOKEN, KEY_REFRESH_TOKEN, KEY_REMEMBER_ME } from "@/domain/common/const/auth-const";
import { AuthRes } from "@/domain/common/models/auth-res";
import { AuthToken } from "@/domain/common/models/auth-token";
import { CurrentUser } from "@/domain/common/models/current-user";
import { buildCurrentUserFromJson, buildJsonFromCurrentUser } from "@/domain/common/models/current-user-factory";
import { api } from "@/infra/api/api";
import Cookies from "js-cookie";
import { LoginReq } from "../models/login-models";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";

function apiBaseUrl(path: string): string {
    return `/api/v1/users/auth/${path}`;
}

// Mock user definitions
const MOCK_USERS = {
    doctor: {
        id: 1,
        email: "doctor@gmail.com",
        firstName: "Dr. Raghavendra",
        lastName: "K J",
        roleName: "DOCTOR",
        roleType: StaffRoleType.DOCTOR,
    },
    frontDesk: {
        id: 2,
        email: "frontdesk@gmail.com",
        firstName: "Front",
        lastName: "Desk",
        roleName: "FRONT_DESK",
        roleType: StaffRoleType.FRONT_DESK,
    },
    admin: {
        id: 3,
        email: "admin@gmail.com",
        firstName: "Admin",
        lastName: "User",
        roleName: "ADMIN",
        roleType: StaffRoleType.ADMIN,
    }
};

export async function login(req: LoginReq): Promise<ResEither<AppError, AuthRes>> {
    try {
        if (1 === 1) {
            const res = (await mockLogin(req)).getOrThrow();
            return ResEither.data(res);
        }
        const response = await api.client.post(apiBaseUrl("login/"), req.toJson());
        const data = AuthRes.tempFromJson(response.data);
        return ResEither.data(data);
    }
    catch (error) {
        console.error("Login error:", error);
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}

export async function mockLogin(req: LoginReq): Promise<ResEither<AppError, AuthRes>> {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const user = Object.values(MOCK_USERS).find(u => u.email === req.identifier);
    console.log("Mock login user:", user);

    if (!user) {
        return ResEither.error(new AppError({
            message: "Invalid credentials",
            description: "The email or password you entered is incorrect.",
            code: "AUTH_INVALID_CREDENTIALS"
        }));
    }

    const mockResponse = {
        access: "mock_access_token_" + Date.now(),
        refresh: "mock_refresh_token_" + Date.now(),
        user: {
            id: user.id,
            email: user.email,
            first_name: user.firstName,
            role_name: user.roleName
        }
    };
    const data = AuthRes.tempFromJson(mockResponse);
    return ResEither.data(data);
}

export async function saveAuthToken({ authToken, currentUser, rememberMe }: { authToken: AuthToken; currentUser: CurrentUser; rememberMe: boolean }): Promise<void> {
    const options: Cookies.CookieAttributes = { path: '/' };
    if (rememberMe) {
        options.expires = AUTH_COOKIE_EXPIRY_SECONDS;
    }
    Cookies.set(KEY_ACCESS_TOKEN, authToken.accessToken, options);
    Cookies.set(KEY_REFRESH_TOKEN, authToken.refreshToken, options);
    if (rememberMe) {
        Cookies.set(KEY_REMEMBER_ME, "true", options);
    }
    localStorage.setItem("auth/user", JSON.stringify(buildJsonFromCurrentUser(currentUser)));
}

export function updateAuthTokenInStorage({ authToken }: { authToken: AuthToken }): void {
    const rememberMe = Cookies.get(KEY_REMEMBER_ME) === "true";
    const options: Cookies.CookieAttributes = { path: '/' };
    if (rememberMe) {
        options.expires = AUTH_COOKIE_EXPIRY_SECONDS;
    }
    Cookies.set(KEY_ACCESS_TOKEN, authToken.accessToken, options);
    Cookies.set(KEY_REFRESH_TOKEN, authToken.refreshToken, options);
}


export async function getSavedAuthToken(): Promise<AuthToken | null> {
    try {
        const accessToken = Cookies.get(KEY_ACCESS_TOKEN);
        const refreshToken = Cookies.get(KEY_REFRESH_TOKEN);
        if (!accessToken || !refreshToken) {
            return null;
        }
        const authToken = new AuthToken({ accessToken, refreshToken });
        return authToken;
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        console.error("Error getting saved auth token:", appError);
        return null;
    }
}

export async function clearSavedAuthDetails(): Promise<void> {
    Cookies.remove(KEY_ACCESS_TOKEN, { path: '/' });
    Cookies.remove(KEY_REFRESH_TOKEN, { path: '/' });
    localStorage.removeItem("auth/user");
}

export async function getSavedAuthRes(): Promise<AuthRes | null> {
    try {
        const authToken = await getSavedAuthToken();
        if (!authToken) {
            return null;
        }
        const userJson = localStorage.getItem("auth/user");
        if (!userJson) {
            return null;
        }
        const currentUser = buildCurrentUserFromJson(JSON.parse(userJson));
        return new AuthRes({ token: authToken, user: currentUser });
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        console.error("Error getting saved auth res:", appError);
        return null;
    }
}

export async function refreshAuthToken({ refreshToken }: { refreshToken: string }): Promise<ResEither<AppError, AuthToken>> {
    try {
        const response = await api.client.post(apiBaseUrl("refresh/"), {
            refresh: refreshToken,
        },);
        const newAccessToken = response.data.access;
        const newAuthToken = new AuthToken({ accessToken: newAccessToken, refreshToken });
        return ResEither.data(newAuthToken);
    }
    catch (error) {
        console.error("Refresh token error:", error);
        const appError = AppError.fromAny(error);
        return ResEither.error(appError);
    }
}