import { AuthToken } from "./auth-token";
import { AdminUser } from "./admin-user";
import { PatientUser } from "./patient-user";
import type { JsonObject } from "@/core/types/json";
import type { CurrentUser } from "./current-user";

export class AuthResponse {
    public readonly token: AuthToken;
    public readonly user: CurrentUser;

    constructor({ token, user }: { token: AuthToken; user: AdminUser | PatientUser }) {
        this.token = token;
        this.user = user;
    }

    static fromJson(json: JsonObject): AuthResponse {
        return new AuthResponse({
            token: AuthToken.fromJson(json.token),
            user: json.user.userType === 'ADMIN' ? AdminUser.fromJson(json.user) : PatientUser.fromJson(json.user)
        });
    }
}