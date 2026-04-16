import type { StaffSessionRole } from "@/domain/common/models/staff-session-role";
import type { RoleListItem } from "@/domain/usermgmt/models/role-mgmt-models";
import { canDeactivateRole } from "@/features/shared/permissions/role-permissions";

export function canShowDeactivateAction(role: RoleListItem, sessionRole: StaffSessionRole): boolean {
    return role.isActive && !role.isDefault && !role.isSuperAdmin && canDeactivateRole(sessionRole);
}
