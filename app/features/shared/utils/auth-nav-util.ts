import type { NavigateFunction } from "react-router"
import { adminHomeRoute } from "../routes/admin-routes";
import { patientHomePageRoute } from "../routes/patient-routes";
import type { UserType } from "@/domain/common/models/user-type";

export function getUserHomeRoute(userType: UserType) {
    return userType.isStaff ? adminHomeRoute : patientHomePageRoute;
}







export function navigateToAdminLogin(navigate: NavigateFunction) {
    navigate(getAdminLoginPath());
}

export function getAdminLoginPath() {
    return "/admin-login";
}

export function getAdminHomePath() {
    return adminHomeRoute;
}

export function navigateToAdminHome(navigate: NavigateFunction) {
    navigate(getAdminHomePath());
}

export function getForgotPasswordPath() {
    return "/forgot-password";
}

export function navigateToPatientLogin(navigate: NavigateFunction) {
    navigate(getPatientLoginPath());
}

export function getPatientLoginPath() {
    return "/patient-login";
}

export function getPatientHomePath() {
    return patientHomePageRoute;
}

export function navigateToPatientHome(navigate: NavigateFunction) {
    navigate(getPatientHomePath());
}
export function navigateToChangePassword(navigate: NavigateFunction) {
    navigate("/change-password");
}
