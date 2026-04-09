import type { StaffSessionRole } from "@/domain/common/models/staff-session-role";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import { canDeactivateStaff } from "@/features/shared/permissions/staff-permissions";

export function canShowDeactivateAction(staff: StaffListItem, sessionRole: StaffSessionRole): boolean {
    return staff.isActive && !staff.isSuperAdmin && canDeactivateStaff(sessionRole);
}
