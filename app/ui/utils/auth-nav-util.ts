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

export function navigateToForgotPassword(navigate: NavigateFunction) {
    navigate(getForgotPasswordPath());
}
