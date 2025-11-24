import { Permissions } from "@/domain/auth/models/permissions";
import type { CurrentStaffUser } from "@/domain/common/models/current-staff-user";

export function canEditFacilitySettings(staff: CurrentStaffUser): boolean {
    return staff.sessionRole.hasPermission(Permissions.FACILITY_SETTINGS_EDIT);
}

export function canViewFacilitySettings(staff: CurrentStaffUser): boolean {
    return staff.sessionRole.hasPermission(Permissions.FACILITY_SETTINGS_VIEW);
}