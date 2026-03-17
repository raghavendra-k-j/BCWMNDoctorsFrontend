import { Permissions } from "@/domain/auth/models/permissions";
import type { StaffSessionRole } from "@/domain/common/models/staff-session-role";

//#region Master Data - Medical History Permissions
//Code Review: COMPLETED

// View Medical History
export function canViewMedicalHistoryMasterData(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.MASTER_DATA_MEDICAL_HISTORY_VIEW);
}

// Create Medical History
export function canCreateMedicalHistoryMasterData(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.MASTER_DATA_MEDICAL_HISTORY_CREATE);
}

// Edit Medical History
export function canEditMedicalHistoryMasterData(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.MASTER_DATA_MEDICAL_HISTORY_EDIT);
}

// Deactivate Medical History
export function canDeactivateMedicalHistoryMasterData(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.MASTER_DATA_MEDICAL_HISTORY_DELETE);
}
//#endregion
