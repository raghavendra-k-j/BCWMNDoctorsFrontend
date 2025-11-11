import type { StaffId } from "@/domain/common/types/staff-id";

// Role management endpoints
export const getRoleByIdEndpoint = (id: number) => `dev/api/roles/${id}`;
export const lookupRolesEndpoint = 'dev/api/roles/lookup';
export const queryRolesEndpoint = 'dev/api/roles/query';
export const createRoleEndpoint = 'dev/api/roles';
export const updateRoleEndpoint = (id: number) => `dev/api/roles/${id}/update`;
export const updateRoleStatusEndpoint = (id: number) => `dev/api/roles/${id}/update-status`;
export const getPermissionGroupsEndpoint = 'dev/api/roles/permission-groups';

// Staff management endpoints
export const queryStaffsEndpoint = 'dev/api/staff/query';
export const getStaffDetailByIdEndpoint = (id: StaffId) => `dev/api/staff/${id}`;
export const createStaffEndpoint = 'dev/api/staff';
export const updateStaffEndpoint = (id: StaffId) => `dev/api/staff/${id}/update`;
export const updateStaffStatusEndpoint = (id: number) => `dev/api/staff/${id}/update-status`;
export const updateProfilePictureEndpoint = (id: StaffId) => `dev/api/staff/${id}/update-profile-picture`;
export const updateRegistrationCertificateEndpoint = (id: StaffId) => `dev/api/staff/${id}/update-registration-certificate`;
export const updateDigitalSignatureEndpoint = (id: StaffId) => `dev/api/staff/${id}/update-digital-signature`;