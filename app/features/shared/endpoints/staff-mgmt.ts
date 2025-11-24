// Role management endpoints
export const getRoleByIdEndpoint = (roleId: string) => `dev/api/roles/${roleId}`;
export const lookupRolesEndpoint = 'dev/api/roles/lookup';
export const queryRolesEndpoint = 'dev/api/roles/query';
export const createRoleEndpoint = 'dev/api/roles';
export const updateRoleEndpoint = (roleId: string) => `dev/api/roles/${roleId}/update`;
export const updateRoleStatusEndpoint = (roleId: string) => `dev/api/roles/${roleId}/update-status`;
export const getPermissionGroupsEndpoint = 'dev/api/roles/permission-groups';

// Staff management endpoints
export const queryStaffsEndpoint = 'dev/api/staff/query';
export const getStaffDetailByIdEndpoint = (staffId: string) => `dev/api/staff/${staffId}`;
export const createStaffEndpoint = 'dev/api/staff';
export const updateStaffEndpoint = (staffId: string) => `dev/api/staff/${staffId}/update`;
export const deactivateStaffEndpoint = (staffId: string) => `dev/api/staff/${staffId}/update-status`;
export const updateProfilePictureEndpoint = (staffId: string) => `dev/api/staff/${staffId}/update-profile-picture`;
export const updateRegistrationCertificateEndpoint = (staffId: string) => `dev/api/staff/${staffId}/update-registration-certificate`;
export const updateDigitalSignatureEndpoint = (staffId: string) => `dev/api/staff/${staffId}/update-digital-signature`;
export const generateSlotsEndpoint = (staffId: string) => `dev/api/staff/${staffId}/generate-slots`;
export const listDoctorSlotsEndpoint = (staffId: string) => `dev/api/staff/${staffId}/slots`;

// Doctor fee endpoints
export const addDoctorFeeEndpoint = (staffId: string) => `dev/api/staff/${staffId}/fees`;
export const listDoctorFeesEndpoint = (staffId: string) => `dev/api/staff/${staffId}/fees`;
export const addDoctorFeeAdminEndpoint = 'dev/api/staff/fees';
export const deactivateDoctorFeeEndpoint = (feeId: string) => `dev/api/staff/fees/${feeId}/deactivate`;