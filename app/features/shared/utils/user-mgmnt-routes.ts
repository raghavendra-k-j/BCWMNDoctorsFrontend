import type { UserId } from "@/domain/common/types/user-id";

export function routeCreateUser() {
    return "/admin/users/new";
}

export function routeUserDetailById(userId: UserId) {
    return `/admin/users/${userId}`;
}