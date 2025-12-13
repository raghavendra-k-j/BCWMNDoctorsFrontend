import type { JsonObject } from "@/core/types/json";
import { UserType } from "../models/user-type";
import { CurrentUser } from "../models/current-user";
import { PatientUser } from "../models/patient-user";
import { CurrentStaffUser } from "../models/current-staff-user";
import { AuthToken } from "../models/auth-token";
import { LoginRes } from "../models/login-res";

export function parseLoginRes(json: JsonObject): LoginRes {
    const authToken = AuthToken.fromJson(json.authToken);
    let currentUser: CurrentUser = parseCurrentUser(json.user);
    return new LoginRes({
        authToken: authToken,
        currentUser: currentUser
    });
}

export function parseCurrentUser(json: JsonObject): CurrentUser {
    const userType = UserType.fromValue(json.userType);
    if (userType.isPatient) {
        return PatientUser.fromJson(json);
    }
    else if (userType.isStaff) {
        return CurrentStaffUser.fromJson(json);
    }
    else {
        throw new Error(`Unsupported user type: ${userType}`);
    }
}

export function buildJsonFromCurrentUser(user: CurrentUser): JsonObject {
    const json: JsonObject = {
        id: user.id,
        userType: user.userType.value,
    };
    if (user.userType.isPatient) {
        const patient = user as PatientUser;
        json.name = patient.name;
        json.email = patient.email;
        json.phone = patient.phone;
        json.profilePictureUrl = patient.profilePictureUrl;
    }
    else if (user.userType.isStaff) {
        const admin = user as CurrentStaffUser;
        json.email = admin.email;
        json.firstName = admin.firstName;
        json.lastName = admin.lastName;
        json.sessionRole = admin.sessionRole.toJson();
    }
    else {
        throw new Error(`Unsupported user type: ${user.userType}`);
    }
    return json;
}