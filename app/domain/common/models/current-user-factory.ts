import type { JsonObject } from "@/core/types/json";
import { UserType } from "./user-type";
import { PatientUser } from "./patient-user";
import { AdminUser } from "./admin-user";
import type { CurrentUser } from "./current-user";

export function buildCurrentUserFromJson(json: JsonObject) {
    const userType = UserType.fromValue(json.userType);
    if (userType.isPatient) {
        return PatientUser.fromJson(json);
    }
    else if (userType.isAdmin) {
        return AdminUser.fromJson(json);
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
        json.fullName = patient.fullName;
    }
    else if (user.userType.isAdmin) {
        const admin = user as AdminUser;
        json.email = admin.email;
        json.firstName = admin.firstName;
        json.lastName = admin.lastName;
        json.role = admin.role.toJson();
    }
    else {
        throw new Error(`Unsupported user type: ${user.userType}`);
    }
    return json;
}