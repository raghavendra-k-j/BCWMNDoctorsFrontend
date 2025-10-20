import type { NavigateFunction } from "react-router"

export function navigateToAdminLogin(navigate: NavigateFunction) {
    navigate(getAdminLoginPath());
}

export function getAdminLoginPath() {
    return "/admin-login";
}

export function getAdminHomePath() {
    return "/admin/home";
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
    return "/patient/home";
}

export function navigateToPatientHome(navigate: NavigateFunction) {
    navigate(getPatientHomePath());
}
export function navigateToChangePassword(navigate: NavigateFunction) {
    navigate("/change-password");
}
