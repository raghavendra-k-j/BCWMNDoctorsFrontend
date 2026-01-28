/*
* File having shared routes for both staff and patient portal
*/

import type { UserType } from "@/domain/common/models/user-type";
import { adminHomeRoute } from "./admin-routes";
import { adminLoginRoute, patientLoginRoute } from "./auth-routes";
import { patientHomePageRoute } from "./patient-routes";

export const meetingRoute = "/meeting/:meetingId";


//#region Route Helpers
/**
 * Get the homepage route based on user type.
 * @param userType - The user type (UserType.STAFF or UserType.PATIENT)
 */
export function getUserHomeRoute(userType: UserType) {
    return userType.isStaff ? adminHomeRoute : patientHomePageRoute;
}

/**
 * Get the login page route based on user type.
 * @param userType - The user type (UserType.STAFF or UserType.PATIENT)
 */
export function getLoginPageRoute(userType: UserType) {
    return userType.isStaff ? adminLoginRoute : patientLoginRoute;
}
//#endregion