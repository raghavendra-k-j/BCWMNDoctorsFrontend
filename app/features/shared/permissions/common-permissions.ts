import { Permissions } from "@/domain/auth/models/permissions";
import type { StaffSessionRole } from "@/domain/common/models/staff-session-role";

/*
 * Helper function to check if the current user can manage all facilities
 * Code Review: COMPLETED
 */
export function canManageAllFacilities(sessionRole: StaffSessionRole) {
    return sessionRole.isSuperAdmin();
}

//#region Facility Permissions
/*
 * For facility-related permissions, super admins automatically have access
 * without needing to check specific permissions
 * Code Review: COMPLETED
 */
export function canViewFacility(sessionRole: StaffSessionRole) {
    return sessionRole.isSuperAdmin();
}

export function canCreateFacility(sessionRole: StaffSessionRole) {
    return sessionRole.isSuperAdmin();
}

export function canEditFacility(sessionRole: StaffSessionRole) {
    return sessionRole.isSuperAdmin();
}

export function canDeactivateFacility(sessionRole: StaffSessionRole) {
    return sessionRole.isSuperAdmin();
}
//#endregion

//#region Branch Permissions
/*
 * Branch permissions allow super admins OR users with specific branch permissions
 * Code Review: COMPLETED
 */
export function canViewBranch(sessionRole: StaffSessionRole) {
    return canManageAllFacilities(sessionRole) || sessionRole.hasPermission(Permissions.BRANCH_VIEW);
}

export function canCreateBranch(sessionRole: StaffSessionRole) {
    return canManageAllFacilities(sessionRole) || sessionRole.hasPermission(Permissions.BRANCH_CREATE);
}

export function canEditBranch(sessionRole: StaffSessionRole) {
    return canManageAllFacilities(sessionRole) || sessionRole.hasPermission(Permissions.BRANCH_EDIT);
}

export function canDeactivateBranch(sessionRole: StaffSessionRole) {
    return canManageAllFacilities(sessionRole) || sessionRole.hasPermission(Permissions.BRANCH_DEACTIVATE);
}

// Alias for backward compatibility
export const canEditBranchDetails = canEditBranch;
//#endregion

//#region Role Permissions
/*
 * Role permissions require specific role management permissions
 * Code Review: COMPLETED
 */
export function canViewRole(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ROLE_VIEW);
}

export function canCreateRole(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ROLE_CREATE);
}

export function canEditRole(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ROLE_EDIT);
}

export function canDeactivateRole(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ROLE_DEACTIVATE);
}
//#endregion

//#region Application Configuration Permissions
/*
 * Application configuration is only accessible by super admins
 * Code Review: COMPLETED
 */
export function canViewAppConfiguration(sessionRole: StaffSessionRole) {
    return sessionRole.isSuperAdmin();
}
//#endregion

//#region Staff Permissions
/*
 * Staff permissions require specific staff management permissions
 * Code Review: COMPLETED
 */
export function canViewStaff(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.STAFF_VIEW);
}

export function canCreateStaff(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.STAFF_CREATE);
}

export function canEditStaff(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.STAFF_EDIT);
}

export function canDeactivateStaff(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.STAFF_DEACTIVATE);
}
//#endregion

//#region Patient Permissions
/*
 * Patient permissions require specific patient management permissions
 * Code Review: COMPLETED
 */
export function canViewPatient(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_VIEW);
}

export function canCreatePatient(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_CREATE);
}

export function canEditPatient(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_EDIT);
}

export function canDeactivatePatient(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_DEACTIVATE);
}
//#endregion

//#region Facility Unavailability Permissions
/*
 * Unavailability permissions allow super admins OR users with specific permissions
 * Code Review: COMPLETED
 */
export function canViewFacilityUnavailability(sessionRole: StaffSessionRole) {
    return canManageAllFacilities(sessionRole) || sessionRole.hasPermission(Permissions.FACILITY_UNAVAILABILITY_VIEW);
}

export function canCreateFacilityUnavailability(sessionRole: StaffSessionRole) {
    return canManageAllFacilities(sessionRole) || sessionRole.hasPermission(Permissions.FACILITY_UNAVAILABILITY_CREATE);
}

export function canEditFacilityUnavailability(sessionRole: StaffSessionRole) {
    return canManageAllFacilities(sessionRole) || sessionRole.hasPermission(Permissions.FACILITY_UNAVAILABILITY_EDIT);
}

export function canDeleteFacilityUnavailability(sessionRole: StaffSessionRole) {
    return canManageAllFacilities(sessionRole) || sessionRole.hasPermission(Permissions.FACILITY_UNAVAILABILITY_DELETE);
}
//#endregion