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

//#region Current Obstetric Profile Management
//Code Review: COMPLETED

// Create Obstetric Profile
export function canCreatePregnancy(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_OBSTETRIC_PROFILE_CREATE);
}

// View Obstetric Profile
export function canViewPregnancy(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_OBSTETRIC_PROFILE_VIEW);
}

// Edit Obstetric Profile
export function canEditPregnancy(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_OBSTETRIC_PROFILE_EDIT);
}
//#endregion


//#region Patient Medical Records Permissions
//Code Review: COMPLETED

// Create Patient Report
export function canCreatePatientReport(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORDS_CREATE);
}

// Edit Patient Report
export function canEditPatientReport(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORDS_EDIT);
}

// Delete Patient Report
export function canDeletePatientReport(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORDS_DELETE);
}

// View All Patient Reports
export function canViewPatientReport(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.PATIENT_MEDICAL_RECORDS_VIEW);
}

//#endregion

//#region Gynae Visit Management
//Code Review: COMPLETED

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

//#region Maternal Care Management
//Code Review: COMPLETED
export function canAccessMaternalCare(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.MATERNAL_CARE_VIEW);
}
//#endregion

//#region ANC/PNC Visit Management
//Code Review: COMPLETED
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

//#region Obstetric History Management
//Code Review: COMPLETED

// Obstetric Summary
export function canViewObstetricSummary(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.OBSTETRIC_SUMMARY_VIEW);
}

export function canCreateObstetricSummary(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.OBSTETRIC_SUMMARY_CREATE);
}

export function canEditObstetricSummary(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.OBSTETRIC_SUMMARY_EDIT);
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
//#endregion

//#region Current Obstetric Medical History Management
//Code Review: COMPLETED

export function canViewAncPncMedicalHistory(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ANCPNC_MEDICAL_HISTORY_VIEW);
}

export function canUpsertAncPncMedicalHistory(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.ANCPNC_MEDICAL_HISTORY_UPSERT);
}

// Deprecated: Use canUpsertAncPncMedicalHistory instead
export function canCreateAncPncMedicalHistory(sessionRole: StaffSessionRole) {
    return canUpsertAncPncMedicalHistory(sessionRole);
}

export function canEditAncPncMedicalHistory(sessionRole: StaffSessionRole) {
    return canUpsertAncPncMedicalHistory(sessionRole);
}
//#endregion
