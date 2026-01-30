import { Permissions } from "@/domain/auth/models/permissions";
import type { StaffSessionRole } from "@/domain/common/models/staff-session-role";

//#region Medical History Permissions
/*
 * Medical History permissions allow super admins OR users with specific permissions
 * Code Review: COMPLETED
 */
export function canViewMedicalHistoryMasterData(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.MASTER_DATA_MEDICAL_HISTORY_VIEW);
}

export function canCreateMedicalHistoryMasterData(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.MASTER_DATA_MEDICAL_HISTORY_CREATE);
}

export function canEditMedicalHistoryMasterData(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.MASTER_DATA_MEDICAL_HISTORY_EDIT);
}

export function canDeleteMedicalHistoryMasterData(sessionRole: StaffSessionRole) {
    return sessionRole.hasPermission(Permissions.MASTER_DATA_MEDICAL_HISTORY_DELETE);
}
//#endregion
