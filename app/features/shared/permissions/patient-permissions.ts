import { Permissions } from "@/domain/auth/models/permissions";
import type { StaffSessionRole } from "@/domain/common/models/staff-session-role";

//#region Patient Profile

// Create Patient
export function canCreatePatient(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_CREATE);
}

// Edit Patient Details
export function canEditPatient(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_EDIT);
}

export function canDeactivatePatient(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_DEACTIVATE);
}

// View All Patients List
export function canViewPatient(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_VIEW);
}

// View Patient Overview
export function canViewPatientOverview(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_OVERVIEW_VIEW);
}

//#endregion

//#region Patient Medical Records

// Create Patient Medical Record
export function canCreatePatientMedicalRecords(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORDS_CREATE);
}

// Edit Patient Medical Record
export function canEditPatientMedicalRecords(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORDS_EDIT);
}

// Delete Patient Medical Record
export function canDeletePatientMedicalRecords(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORDS_DELETE);
}

// View All Patient Medical Records
export function canViewPatientMedicalRecords(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORDS_VIEW);
}

//#endregion

//#region Gynae Visits

export function canViewGynaeVisit(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.GYNAE_VISIT_VIEW);
}

export function canCreateGynaeVisit(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.GYNAE_VISIT_CREATE);
}

export function canEditGynaeVisit(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.GYNAE_VISIT_EDIT);
}

export function canPrintGynaeVisit(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.GYNAE_VISIT_PRINT);
}

//#endregion

//#region ANC/PNC Management
export function canAccessAncPncModule(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.MATERNAL_CARE_VIEW);
}

// Current Obstetric Profile
export function canViewObstetricProfile(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_OBSTETRIC_PROFILE_VIEW);
}

export function canCreateObstetricProfile(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_OBSTETRIC_PROFILE_CREATE);
}

export function canEditObstetricProfile(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_OBSTETRIC_PROFILE_EDIT);
}

// Obstetric Medical History
export function canViewAncPncMedicalHistory(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ANCPNC_MEDICAL_HISTORY_VIEW);
}

export function canUpsertAncPncMedicalHistory(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ANCPNC_MEDICAL_HISTORY_UPSERT);
}

// Obstetric History
export function canViewObstetricHistory(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.OBSTETRIC_HISTORY_VIEW);
}

export function canCreateObstetricHistory(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.OBSTETRIC_HISTORY_CREATE);
}

export function canEditObstetricHistory(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.OBSTETRIC_HISTORY_EDIT);
}

// ANC/PNC Visits
export function canViewAncPncVisit(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ANCPNC_VISIT_VIEW);
}

export function canCreateAncPncVisit(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ANCPNC_VISIT_CREATE);
}

export function canEditAncPncVisit(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ANCPNC_VISIT_EDIT);
}

export function canPrintAncPncVisit(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ANCPNC_VISIT_PRINT);
}
//#endregion