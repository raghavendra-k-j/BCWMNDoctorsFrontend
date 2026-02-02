import { logger } from "@/core/utils/logger";
import { Permissions } from "@/domain/auth/models/permissions";
import type { StaffSessionRole } from "@/domain/common/models/staff-session-role";

//#region Facility Permissions
//Code Review: COMPLETED
// Edit facility details
export function canEditFacilitySettings(sessionRole: StaffSessionRole) {
    logger.debug("canEditFacilitySettings", sessionRole);
    return sessionRole.isSuperAdmin || sessionRole.hasPermission(Permissions.FACILITY_SETTINGS_EDIT);
}
//#endregion

//#region Branch Permissions
//Code Review: COMPLETED

// List all branches
export function canViewBranch(sessionRole: StaffSessionRole) {
    return sessionRole.isSuperAdmin || sessionRole.hasPermission(Permissions.BRANCH_VIEW);
}

// Create new branch
export function canCreateBranch(sessionRole: StaffSessionRole) {
    return sessionRole.isSuperAdmin || sessionRole.hasPermission(Permissions.BRANCH_CREATE);
}

// Edit branch details
export function canEditBranch(sessionRole: StaffSessionRole) {
    return sessionRole.isSuperAdmin || sessionRole.hasPermission(Permissions.BRANCH_EDIT);
}

// Deactivate branch
export function canDeactivateBranch(sessionRole: StaffSessionRole) {
    return sessionRole.isSuperAdmin || sessionRole.hasPermission(Permissions.BRANCH_DEACTIVATE);
}
//#endregion

//#region Facility Unavailability Permissions
//Code Review: COMPLETED
// View facility unavailability
export function canViewFacilityUnavailability(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.FACILITY_HOLIDAY_VIEW);
}

// Create facility unavailability
export function canCreateFacilityUnavailability(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.FACILITY_HOLIDAY_CREATE);
}

// Edit facility unavailability
export function canEditFacilityUnavailability(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.FACILITY_HOLIDAY_EDIT);
}

// Delete facility unavailability
export function canDeleteFacilityUnavailability(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.FACILITY_HOLIDAY_DELETE);
}
//#endregion
