import { Permissions } from "@/domain/auth/models/permissions";
import type { StaffSessionRole } from "@/domain/common/models/staff-session-role";

//#region Staff Permissions
//Code Review: COMPLETED

// List all staff and view staff details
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

//#region Availability Management (Doctor)
//Code Review: COMPLETED

// View Doctor Availability
export function canViewDoctorAvailability(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.DOCTOR_AVAILABILITY_VIEW);
}

// Create Doctor Availability
export function canCreateDoctorAvailability(sessionRole: StaffSessionRole) {
     return sessionRole.hasPermission(Permissions.DOCTOR_AVAILABILITY_CREATE);
}

// Edit Doctor Availability
export function canEditDoctorAvailability(sessionRole: StaffSessionRole) {
     return sessionRole.hasPermission(Permissions.DOCTOR_AVAILABILITY_EDIT);
}

// Delete Doctor Availability
export function canDeleteDoctorAvailability(sessionRole: StaffSessionRole) {
     return sessionRole.hasPermission(Permissions.DOCTOR_AVAILABILITY_DELETE);
}

// View Doctor Unavailability
export function canViewDoctorUnavailability(sessionRole: StaffSessionRole) {
     return sessionRole.hasPermission(Permissions.DOCTOR_UNAVAILABILITY_VIEW);
}

// Create Doctor Unavailability
export function canCreateDoctorUnavailability(sessionRole: StaffSessionRole) {
     return sessionRole.hasPermission(Permissions.DOCTOR_UNAVAILABILITY_CREATE);
}

// Edit Doctor Unavailability
export function canEditDoctorUnavailability(sessionRole: StaffSessionRole) {
     return sessionRole.hasPermission(Permissions.DOCTOR_UNAVAILABILITY_EDIT);
}

// Delete Doctor Unavailability
export function canDeleteDoctorUnavailability(sessionRole: StaffSessionRole) {
     return sessionRole.hasPermission(Permissions.DOCTOR_UNAVAILABILITY_DELETE);
}
//#endregion
