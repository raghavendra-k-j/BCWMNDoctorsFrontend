import { Permissions } from "@/domain/auth/models/permissions";
import type { CurrentStaffUser } from "../models/current-staff-user";

export function canCreateAppointment(user: CurrentStaffUser): boolean {
    return user.sessionRole.type.isAdmin || user.sessionRole.type.isFrontDesk;
}

export function canCreatePatient(user: CurrentStaffUser): boolean {
    return user.sessionRole.hasPermission(Permissions.PATIENT_CREATE);
}

export function canAccessUserManagement(user: CurrentStaffUser): boolean {
    return user.sessionRole.type.isAdmin || user.sessionRole.type.isFrontDesk;
}

export function canAccessAdministration(user: CurrentStaffUser): boolean {
    return user.sessionRole.type.isAdmin;
}

export function canManageFacilityUnavailability(user: CurrentStaffUser): boolean {
    return user.sessionRole.type.isAdmin;
}

export function canManageFacilityNotifications(user: CurrentStaffUser): boolean {
    return user.sessionRole.type.isAdmin;
}

export function canManageFacilitySettings(user: CurrentStaffUser): boolean {
    return user.sessionRole.type.isAdmin;
}