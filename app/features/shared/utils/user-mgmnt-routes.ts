import type { StaffId } from "@/domain/common/types/staff-id";

export function routeCreateUser() {
    return "/admin/users/new";
}

export function routeUserDetailById(userId: StaffId) {
    return `/admin/users/${userId}`;
}