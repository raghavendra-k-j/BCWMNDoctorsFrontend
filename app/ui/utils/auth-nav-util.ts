import type { NavigateFunction } from "react-router"

export function navigateToAdminLogin(navigate: NavigateFunction) {
    navigate(getAdminLoginPath());
}

export function getAdminLoginPath() {
    return "/admin/login";
}