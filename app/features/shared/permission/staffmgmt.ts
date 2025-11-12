import type { CurrentStaffUser } from "@/domain/common/models/current-staff-user";
import { Permissions } from "@/domain/auth/models/permissions";

export function canCreateStaff(staff: CurrentStaffUser): boolean {
   return true
    return staff.sessionRole.hasPermission(Permissions.STAFF_CREATE);
}

export function canEditStaff(staff: CurrentStaffUser): boolean {
     return true
    return staff.sessionRole.hasPermission(Permissions.STAFF_EDIT);
}

export function canViewStaff(staff: CurrentStaffUser): boolean {
     return true
    return staff.sessionRole.hasPermission(Permissions.STAFF_VIEW);
}

export function canDeactivateStaff(staff: CurrentStaffUser): boolean {
     return true
    return staff.sessionRole.hasPermission(Permissions.STAFF_DEACTIVATE);
}

export function canCreateRole(staff: CurrentStaffUser): boolean {
     return true
    return staff.sessionRole.hasPermission(Permissions.ROLE_CREATE);
}

export function canEditRole(staff: CurrentStaffUser): boolean {
     return true
    return staff.sessionRole.hasPermission(Permissions.ROLE_EDIT);
}

export function canViewRole(staff: CurrentStaffUser): boolean {
     return true
    return staff.sessionRole.hasPermission(Permissions.ROLE_VIEW);
}

export function canDeactivateRole(staff: CurrentStaffUser): boolean {
     return true
    return staff.sessionRole.hasPermission(Permissions.ROLE_DEACTIVATE);
}