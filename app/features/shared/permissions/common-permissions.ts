import { Permissions } from "@/domain/auth/models/permissions";
import type { StaffSessionRole } from "@/domain/common/models/staff-session-role";

//#region Facility Permissions
//Code Review: COMPLETED
// Can able to perform all facility related operations
export function canManageAllFacilities(sessionRole: StaffSessionRole) {
    return sessionRole.isSuperAdmin;
}

// Change facility app configuration
export function canChangeFacilityAppConfiguration(sessionRole: StaffSessionRole) {
    return sessionRole.isSuperAdmin;
}

// Edit facility details
export function canEditFacilitySettings(sessionRole: StaffSessionRole) {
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

//#region Staff Permissions
//Code Review: COMPLETED

// List all staff
export function canViewStaff(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.STAFF_VIEW);
}

// Create new staff
export function canCreateStaff(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.STAFF_CREATE);
}

// Edit staff details
export function canEditStaff(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.STAFF_EDIT);
}

// Deactivate staff
export function canDeactivateStaff(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.STAFF_DEACTIVATE);
}
//#endregion

//#region Patient Permissions
//Code Review: COMPLETED

// List all patients
export function canViewPatient(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_VIEW);
}

// Create new patient
export function canCreatePatient(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_CREATE);
}

// Edit patient details
export function canEditPatient(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_EDIT);
}

// Deactivate patient
export function canDeactivatePatient(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_DEACTIVATE);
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