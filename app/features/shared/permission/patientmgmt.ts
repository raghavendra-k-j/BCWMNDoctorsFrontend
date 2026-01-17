import { Permissions } from "@/domain/auth/models/permissions";
import type { CurrentStaffUser } from "@/domain/common/models/current-staff-user";

export function canCreatePatient(staff: CurrentStaffUser): boolean {
    return staff.sessionRole.hasPermission(Permissions.PATIENT_CREATE);
}

export function canEditPatient(staff: CurrentStaffUser): boolean {
    return staff.sessionRole.hasPermission(Permissions.PATIENT_EDIT);
}

export function canViewPatient(staff: CurrentStaffUser): boolean {
    return staff.sessionRole.hasPermission(Permissions.PATIENT_VIEW);
}

export function canDeactivatePatient(staff: CurrentStaffUser): boolean {
    return staff.sessionRole.hasPermission(Permissions.PATIENT_DEACTIVATE);
}

export function canManagePatientRecords(staff: CurrentStaffUser): boolean {
    return true;
    return staff.sessionRole.hasPermission(Permissions.PATIENT_RECORD_MANAGE);

}