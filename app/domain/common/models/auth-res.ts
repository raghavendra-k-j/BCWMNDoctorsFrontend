import type { JsonObject } from "@/core/types/json";
import { StaffUser } from "./staff-user";
import { AuthToken } from "./auth-token";
import type { CurrentUser } from "./current-user";
import { PatientUser } from "./patient-user";
import { UserType } from "./user-type";
import { StaffRoleBase } from "./staff-role-base";
import { StaffRoleType } from "./staff-role-type";

export class AuthRes {
    public readonly authToken: AuthToken;
    public readonly currentUser: CurrentUser;

    constructor({ token, user }: { token: AuthToken; user: CurrentUser }) {
        this.authToken = token;
        this.currentUser = user;
    }

    static fromJson(json: JsonObject): AuthRes {
        const authToken = AuthToken.fromJson(json.token);
        const userType = UserType.fromValue(json.user.userType);
        let user: CurrentUser;
        if (userType.isPatient) {
            user = PatientUser.fromJson(json.user);
        }
        else {
            user = StaffUser.fromJson(json.user);
        }
        return new AuthRes({
            token: authToken,
            user: user
        });
    }

    static tempFromJson(json: JsonObject): AuthRes {
        const accessToken = json.access;
        const refreshToken = json.refresh;
        const authToken = new AuthToken({ accessToken, refreshToken });
        const userType = UserType.STAFF;
        const userId = json.user.id;
        const email = json.user.email;
        const firstName = json.user.first_name;
        const lastName = "";
        const roleName = json.user.role_name;
        const role = new StaffRoleBase({
            id: 1,
            name: roleName,
            type: StaffRoleType.fromValue(roleName)
        });
        const user = new StaffUser({
            id: userId,
            userType: userType,
            email: email,
            firstName: firstName,
            lastName: lastName,
            role: role
        });
        return new AuthRes({
            token: authToken,
            user: user
        });
    }

}