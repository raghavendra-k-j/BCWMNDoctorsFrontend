export const startupEndpoint = (facilityId: number) => `dev/api/config/facility-config?facilityId=${facilityId}`;



export const staffLoginEndpoint = 'dev/api/staff/auth/login';
export const staffLogoutEndpoint = 'dev/api/staff/auth/logout';
export const staffMeEndpoint = 'dev/api/staff/auth/me';

export const patientLoginEndpoint = 'dev/api/patient/auth/login';
export const patientLogoutEndpoint = 'dev/api/patient/auth/logout';
export const patientMeEndpoint = 'dev/api/patient/auth/me';

export const applicationconfigload = `/dev/api/api/config/load`;
export const applicationconfigsave = `/dev/api/api/config/save`;
export const networkSpeedTestUploadEndpoint = '/dev/api/network-speed/upload-test';
export const networkSpeedTestDownloadEndpoint = '/dev/api/network-speed/download-test';