import type { JsonObject } from "@/core/types/json";
import { AuthToken } from "../models/auth-token";
import { CurrentPatientUser } from "../models/current-patient-user";
import { CurrentStaffUser } from "../models/current-staff-user";
import { CurrentUser } from "../models/current-user";
import { LoginRes } from "../models/login-res";
import { UserType } from "../models/user-type";

export function parseLoginRes(json: JsonObject): LoginRes {
    const authToken = AuthToken.fromJson(json.authToken);
    let currentUser: CurrentUser = parseCurrentUser(json.user);
    return new LoginRes({
        authToken: authToken,
        currentUser: currentUser
    });
}

export function parseCurrentUser(json: JsonObject): CurrentUser {
    const userType = UserType.requireFromValue(json.userType);
    if (userType.isPatient) {
        return CurrentPatientUser.fromJson(json);
    }
    else if (userType.isStaff) {
        return CurrentStaffUser.fromJson(json);
    }
    else {
        throw new Error(`Unsupported user type: ${userType}`);
    }
}