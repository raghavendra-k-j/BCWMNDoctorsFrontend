import { Permissions } from "@/domain/auth/models/permissions";
import type { StaffSessionRole } from "@/domain/common/models/staff-session-role";

//#region Appointments Permissions
//Code Review: COMPLETED

// Create Appointment
export function canCreateAppt(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ONLINE_APPOINTMENTS_CREATE);
}

// View All Appointment and View Appointment Details
export function canViewAppt(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ONLINE_APPOINTMENTS_VIEW);
}

// Cancel Appointment
export function canCancelAppt(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ONLINE_APPOINTMENTS_CANCEL);
}

// Reschedule Appointment
export function canRescheduleAppt(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ONLINE_APPOINTMENTS_RESCHEDULE);
}

// Complete Appointment
export function canCompleteAppt(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ONLINE_APPOINTMENTS_COMPLETE);
}

// Manage Expired Appointments
export function canManageExpiredAppt(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ONLINE_APPOINTMENTS_MANAGE_EXPIRED);
}
//#endregion
