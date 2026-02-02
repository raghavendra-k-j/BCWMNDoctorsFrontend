import { Permissions } from "@/domain/auth/models/permissions";
import type { StaffSessionRole } from "@/domain/common/models/staff-session-role";

//#region Role Permissions
//Code Review: COMPLETED

// List all roles
export function canViewRole(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ROLE_VIEW);
}

// Create new role
export function canCreateRole(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ROLE_CREATE);
}

// Edit role details
export function canEditRole(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ROLE_EDIT);
}

// Deactivate role
export function canDeactivateRole(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ROLE_DEACTIVATE);
}
//#endregion