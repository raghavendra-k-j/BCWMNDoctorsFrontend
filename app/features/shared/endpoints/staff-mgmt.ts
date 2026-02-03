
//#region Role Management Endpoints
// Code Review: COMPLETED
export const getRoleByIdEndpoint = (roleId: string) => `dev/api/roles/${roleId}`;
export const lookupRolesEndpoint = 'dev/api/roles/lookup';
export const queryRolesEndpoint = 'dev/api/roles/query';
export const createRoleEndpoint = 'dev/api/roles';
export const updateRoleEndpoint = (roleId: string) => `dev/api/roles/${roleId}/update`;
export const updateRoleStatusEndpoint = (roleId: string) => `dev/api/roles/${roleId}/deactivate`;
export const getPermissionGroupsEndpoint = 'dev/api/roles/permission-groups';
//#endregion

//#region Staff Management Endpoints
export const queryStaffsEndpoint = 'dev/api/staff/query';
export const getStaffDetailByIdEndpoint = (staffId: string) => `dev/api/staff/${staffId}`;
export const createStaffEndpoint = 'dev/api/staff';
export const updateStaffEndpoint = (staffId: string) => `dev/api/staff/${staffId}/update`;
export const deactivateStaffEndpoint = (staffId: string) => `dev/api/staff/${staffId}/deactivate`;
export const updateProfilePictureEndpoint = (staffId: string) => `dev/api/staff/${staffId}/update-profile-picture`;
export const updateRegistrationCertificateEndpoint = (staffId: string) => `dev/api/staff/${staffId}/update-registration-certificate`;
export const updateDigitalSignatureEndpoint = (staffId: string) => `dev/api/staff/${staffId}/update-digital-signature`;
export const generateSlotsEndpoint = (staffId: string) => `dev/api/staff/${staffId}/generate-slots`;
export const listDoctorSlotsEndpoint = (staffId: string) => `dev/api/staff/${staffId}/slots`;
export const updateDoctorProfileEndpoint = (staffId: string) => `dev/api/staff/${staffId}/update-doctor-profile`;
export const getStaffUpsertPolicyEndpoint = () => `dev/api/staff/upsert-policy`;



// Doctor fee endpoints
export const addDoctorFeeEndpoint = (staffId: string) => `dev/api/staff/${staffId}/fees`;
export const listDoctorFeesEndpoint = (staffId: string) => `dev/api/staff/${staffId}/fees`;
export const addDoctorFeeAdminEndpoint = 'dev/api/staff/fees';
export const deactivateDoctorFeeEndpoint = (feeId: string) => `dev/api/staff/fees/${feeId}/deactivate`;

//Doctor availability endpoints
export const queryDoctorAvailabilitiesEndpoint = (doctorId: string) => `dev/api/doctor/availability/${doctorId}`;
export const upsertDoctorAvailabilityEndpoint = 'dev/api/doctor/availability';

//Doctor unavailability endpoints
export const queryDoctorUnavailabilitiesEndpoint = (doctorId: string) => `dev/api/doctor/nonworkingdays/${doctorId}`;
export const upsertDoctorUnavailabilityEndpoint = 'dev/api/doctor/nonworkingdays';

// Doctor timeslot endpoints (raw slot management)
export const createDoctorTimeslotEndpoint = 'dev/api/doctor-timeslots';
export const listDoctorTimeslotsEndpoint = (doctorId: number) => `dev/api/doctor-timeslots/${doctorId}`;