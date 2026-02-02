import type { StaffSessionRole } from "@/domain/common/models/staff-session-role";

//Code Review: COMPLETED
// Can able to perform all facility related operations
export function canManageAllFacilities(sessionRole: StaffSessionRole) {
    return sessionRole.isSuperAdmin;
}

// Change facility app configuration
export function canChangeFacilityAppConfiguration(sessionRole: StaffSessionRole) {
    return sessionRole.isSuperAdmin;
}