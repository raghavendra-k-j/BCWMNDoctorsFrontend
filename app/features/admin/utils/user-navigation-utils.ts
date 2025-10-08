import type { NavigateFunction } from "react-router";

export function getUsersPath() {
    return "/admin/users";
}

export function navigateToUsers(navigate: NavigateFunction) {
    navigate(getUsersPath());
}

export function getUserDetailPath(userId: string) {
    return `/admin/users/details/${userId}`;
}

export function navigateToUserDetail(navigate: NavigateFunction, userId: string) {
    navigate(getUserDetailPath(userId));
}

export function getNewUserPath() {
    return "/admin/new-user";
}

export function navigateToNewUser(navigate: NavigateFunction) {
    navigate(getNewUserPath());
}

export function getUpsertUserPath(userId?: string) {
    return userId ? `/admin/upsert-user/${userId}` : "/admin/upsert-user";
}

export function navigateToUpsertUser(navigate: NavigateFunction, userId?: string) {
    navigate(getUpsertUserPath(userId));
}