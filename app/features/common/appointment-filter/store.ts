import { lookupRoles } from "@/domain/usermgmt/services/roles-services";
import { queryStaff } from "@/domain/usermgmt/services/staffs-service";
import { queryPatients } from "@/domain/patientmgmt/services/patients-service";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
export async function loadDoctors(
    pageNumber: number = DEFAULT_PAGE_NUMBER,
    pageSize: number = DEFAULT_PAGE_SIZE,
    searchQuery: string = ''
): Promise<{ content: StaffListItem[]; totalElements: number }> {
    const rolesRes = (await lookupRoles({
        searchQuery: null,
        isActive: true,
        roleTypes: [StaffRoleType.DOCTOR.value],
    })).getOrThrow();

    const roleIds = rolesRes.map(r => r.roleId);

    if (roleIds.length === 0) return { content: [], totalElements: 0 };

    const staffRes = (await queryStaff({
        pageNumber: pageNumber,
        pageSize: pageSize,
        searchQuery: searchQuery,
        isActive: true,
        roleIds: roleIds,
    })).getOrThrow();

    return { content: staffRes.content, totalElements: staffRes.totalElements };
}

export async function loadPatients(
    pageNumber: number = DEFAULT_PAGE_NUMBER,
    pageSize: number = DEFAULT_PAGE_SIZE,
    searchQuery: string = ''
): Promise<{ content: PatientListItem[]; totalElements: number }> {
    const patientRes = (await queryPatients({
        pageNumber: pageNumber,
        pageSize: pageSize,
        searchQuery: searchQuery,
        isActive: true,
    })).getOrThrow();

    return { content: patientRes.content, totalElements: patientRes.totalElements };
}
