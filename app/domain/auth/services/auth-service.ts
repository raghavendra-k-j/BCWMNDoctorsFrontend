import { LoginRes, LoginReq, SavedCredentials } from "../models/login-models";
import { AdminUser } from "@/domain/common/models/admin-user";
import { UserRoleType } from "@/domain/common/models/user-role-type";
import { UserRole } from "@/domain/common/models/user-role";
import { AuthToken } from "@/domain/common/models/auth-token";
import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import Cookies from "js-cookie";
import { KEY_SAVED_IDENTIFIER, KEY_SAVED_PASSWORD, KEY_SAVED_REMEMBER_ME, AUTH_SAVED_CREDENTIALS_EXPIRY_MINUTES } from "@/domain/common/const/auth-const";

const sampleUsers = [
    {
        id: 1,
        userType: UserRoleType.ADMIN,
        email: "priya.sharma@clinicmgmt.com",
        password: "password123",
        firstName: "Priya",
        lastName: "Sharma",
        role: new UserRole({ id: 1, name: "Admin" })
    },
    {
        id: 2,
        userType: UserRoleType.ADMIN,
        email: "rajesh.kumar@clinicmgmt.com",
        password: "password123",
        firstName: "Rajesh",
        lastName: "Kumar",
        role: new UserRole({ id: 1, name: "Admin" })
    },
    {
        id: 3,
        userType: UserRoleType.ADMIN,
        email: "anita.verma@clinicmgmt.com",
        password: "password123",
        firstName: "Anita",
        lastName: "Verma",
        role: new UserRole({ id: 1, name: "Admin" })
    },
    {
        id: 4,
        userType: UserRoleType.ADMIN,
        email: "vikram.singh@clinicmgmt.com",
        password: "password123",
        firstName: "Vikram",
        lastName: "Singh",
        role: new UserRole({ id: 1, name: "Admin" })
    },
];

function createDummyLoginRes(email: string): LoginRes {
    const userData = sampleUsers.find(u => u.email === email) || sampleUsers[0];
    const dummyUser = new AdminUser(userData);
    const dummyToken = new AuthToken({
        accessToken: "dummy-access-token",
        refreshToken: "dummy-refresh-token"
    });
    return new LoginRes({ currentUser: dummyUser, accessToken: dummyToken });
}


export async function login(req: LoginReq): Promise<ResEither<AppError, LoginRes>> {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const userData = sampleUsers.find(u => u.email === req.identifier);
    if (!userData || userData.password !== req.password) {
        return ResEither.error(new AppError({ message: "Invalid credentials", description: "The email or password is incorrect", code: "INVALID_CREDENTIALS" }));
    }
    const loginRes = createDummyLoginRes(req.identifier);
    if (req.rememberMe) {
        Cookies.set(KEY_SAVED_IDENTIFIER, req.identifier, { expires: AUTH_SAVED_CREDENTIALS_EXPIRY_MINUTES });
        Cookies.set(KEY_SAVED_PASSWORD, req.password, { expires: AUTH_SAVED_CREDENTIALS_EXPIRY_MINUTES });
        Cookies.set(KEY_SAVED_REMEMBER_ME, "true", { expires: AUTH_SAVED_CREDENTIALS_EXPIRY_MINUTES });
    } else {
        Cookies.remove(KEY_SAVED_IDENTIFIER);
        Cookies.remove(KEY_SAVED_PASSWORD);
        Cookies.remove(KEY_SAVED_REMEMBER_ME);
    }
    return ResEither.data(loginRes);
}

export function getSavedCredentials(): SavedCredentials | null {
    const identifier = Cookies.get(KEY_SAVED_IDENTIFIER);
    const password = Cookies.get(KEY_SAVED_PASSWORD);
    if (identifier && password) {
        return new SavedCredentials({ identifier, password });
    }
    return null;
}