import { Permissions } from "@/domain/auth/models/permissions";
import type { StaffSessionRole } from "@/domain/common/models/staff-session-role";

//#region Medical Report Permissions

// Create Medical Report
export function canCreateMedicalReport(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORD_CREATE);
}

// Edit Medical Report
export function canEditMedicalReport(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORD_EDIT);
}

// Delete Medical Report
export function canDeleteMedicalReport(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORD_DELETE);
}

// View Medical Report
export function canViewMedicalReport(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORD_VIEW);
}
//#endregion
