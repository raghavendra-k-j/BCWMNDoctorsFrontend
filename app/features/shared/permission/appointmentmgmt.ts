import type { CurrentStaffUser } from "@/domain/common/models/current-staff-user";
import { Permissions } from "@/domain/auth/models/permissions";

export function canCreateAppointment(staff: CurrentStaffUser): boolean {
    return staff.sessionRole.hasPermission(Permissions.ONLINE_APPOINTMENTS_CREATE);
}

export function canEditAppointment(staff: CurrentStaffUser): boolean {
    return staff.sessionRole.hasPermission(Permissions.ONLINE_APPOINTMENTS_EDIT);
}

export function canViewAppointment(staff: CurrentStaffUser): boolean {
    return staff.sessionRole.hasPermission(Permissions.ONLINE_APPOINTMENTS_VIEW);
}

export function canRescheduleAppointment(staff: CurrentStaffUser): boolean {
    return staff.sessionRole.hasPermission(Permissions.ONLINE_APPOINTMENTS_RESCHEDULE);
}

export function canCancelAppointment(staff: CurrentStaffUser): boolean {
    return staff.sessionRole.hasPermission(Permissions.ONLINE_APPOINTMENTS_CANCEL);
}