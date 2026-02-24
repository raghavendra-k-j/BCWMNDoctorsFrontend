import { lookupRoles } from "@/domain/usermgmt/services/roles-services";
import { queryStaff } from "@/domain/usermgmt/services/staffs-service";
import { queryPatients } from "@/domain/patientmgmt/services/patients-service";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
export async function loadDoctors(): Promise<StaffListItem[]> {
    const rolesRes = (await lookupRoles({
        searchQuery: null,
        isActive: true,
        roleTypes: [StaffRoleType.DOCTOR.value],
    })).getOrThrow();

    const roleIds = rolesRes.map(r => r.roleId);

    if (roleIds.length === 0) return [];

    const staffRes = (await queryStaff({
        pageNumber: DEFAULT_PAGE_NUMBER,
        pageSize: DEFAULT_PAGE_SIZE,
        searchQuery: '',
        isActive: true,
        roleIds: roleIds,
    })).getOrThrow();

    return staffRes.content;
}

export async function loadPatients(): Promise<PatientListItem[]> {
    const patientRes = (await queryPatients({
        pageNumber: DEFAULT_PAGE_NUMBER,
        pageSize: DEFAULT_PAGE_SIZE,
        searchQuery: '',
        isActive: true,
    })).getOrThrow();

    return patientRes.content;
}
