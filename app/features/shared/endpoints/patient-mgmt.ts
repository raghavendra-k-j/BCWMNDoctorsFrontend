export const queryPatientsEndpoint = 'dev/api/v2/patients/query';
export const createPatientEndpoint = 'dev/api/v2/patients';
export const patientSignupEndpoint = 'dev/api/v2/patients/patient-signup';
export const updatePatientEndpoint = (patientId: string) => `dev/api/v2/patients/${patientId}/update`;
export const getPatientDetailByIdEndpoint = (patientId: string) => `dev/api/v2/patients/${patientId}`;
export const updatePatientProfilePictureEndpoint = (patientId: string) => `dev/api/v2/patients/${patientId}/update-profile-picture`;
export const deactivatePatientEndpoint = (patientId: string) => `dev/api/v2/patients/${patientId}/deactivate`;