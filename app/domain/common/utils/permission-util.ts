import type { StaffRoleType } from "../models/staff-role-type";
import type { StaffUser } from "../models/staff-user";

export function canCreateAppointment(user: StaffUser): boolean {
    return user.role.type.isAdmin || user.role.type.isFrontDesk;
}

export function canCreatePatient(user: StaffUser): boolean {
    return user.role.type.isAdmin || user.role.type.isFrontDesk;
}

export function canAccessUserManagement(user: StaffUser): boolean {
    return user.role.type.isAdmin || user.role.type.isFrontDesk;
}

export function canAccessAdministration(user: StaffUser): boolean {
    return user.role.type.isAdmin;
}

export function canManageFacilityUnavailability(user: StaffUser): boolean {
    return user.role.type.isAdmin;
}

export function canManageFacilityNotifications(user: StaffUser): boolean {
    return user.role.type.isAdmin;
}

export function canManageFacilitySettings(user: StaffUser): boolean {
    return user.role.type.isAdmin;
}