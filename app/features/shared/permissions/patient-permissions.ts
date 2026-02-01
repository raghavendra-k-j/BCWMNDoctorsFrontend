import { Permissions } from "@/domain/auth/models/permissions";
import type { StaffSessionRole } from "@/domain/common/models/staff-session-role";

//#region Patient Permissions
//Code Review: COMPLETED
// Create Patient
export function canCreatePatient(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_CREATE);
}

// Edit Patient Details
export function canEditPatient(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_EDIT);
}

// View All Patients List
export function canViewPatient(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_VIEW);
}

// Add Pregnancy
export function canAddPregnancy(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_PREGNANCY_ADD);
}

// Edit Pregnancy
export function canEditPregnancy(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_PREGNANCY_EDIT);
}
//#endregion

//#region Visit Management
//Code Review: COMPLETED

// Create Visit
export function canCreateVisit(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_VISIT_CREATE);
}

// Edit Visit
export function canEditVisit(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_VISIT_EDIT);
}

// Print Visit Details
export function canPrintVisit(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_VISIT_PRINT);
}
//#endregion

//#region Patient Medical Record Permissions
//Code Review: COMPLETED

// Create Patient Report
export function canCreatePatientReport(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORD_CREATE);
}

// Edit Patient Report
export function canEditPatientReport(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORD_EDIT);
}

// Delete Patient Report
export function canDeletePatientReport(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORD_DELETE);
}

// View All Patient Reports
export function canViewPatientReport(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_VIEW);
}
//#endregion
