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
export const getStaffDetailByIdEndpoint = (staffId: number) => `dev/api/staff/${staffId}`;
export const createStaffEndpoint = 'dev/api/staff';
export const updateStaffEndpoint = (staffId: number) => `dev/api/staff/${staffId}/update`;
export const updateStaffStatusEndpoint = (staffId: number) => `dev/api/staff/${staffId}/update-status`;
export const updateProfilePictureEndpoint = (staffId: number) => `dev/api/staff/${staffId}/update-profile-picture`;
export const updateRegistrationCertificateEndpoint = (staffId: number) => `dev/api/staff/${staffId}/update-registration-certificate`;
export const updateDigitalSignatureEndpoint = (staffId: number) => `dev/api/staff/${staffId}/update-digital-signature`;