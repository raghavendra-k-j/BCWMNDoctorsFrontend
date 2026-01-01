import type { UserType } from "@/domain/common/models/user-type";
import { adminHomeRoute } from "./admin-routes";
import { adminLoginRoute, patientLoginRoute } from "./auth-routes";
import { patientHomePageRoute } from "./patient-routes";

export const meetingRoute = "/meeting/:meetingLink";


// Get the homepage route based on the user type
export function getUserHomeRoute(userType: UserType) {
    return userType.isStaff ? adminHomeRoute : patientHomePageRoute;
}

// Get the login page route based on the user type
export function getLoginPageRoute(userType: UserType) {
    return userType.isStaff ? adminLoginRoute : patientLoginRoute;
}