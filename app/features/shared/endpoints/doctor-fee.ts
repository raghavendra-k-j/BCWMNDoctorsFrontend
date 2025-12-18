export const getFallbackFeeEndpoint = 'dev/api/doctor-consultation-fee/fallback-fee';
export const getDoctorFeeByApptTypeEndpoint = (doctorId: string, apptTypeId: string) => `dev/api/doctor-consultation-fee/${doctorId}/appt-type/${apptTypeId}`;
export const createDoctorFeeEndpoint = 'dev/api/doctor-consultation-fee';
export const updateDoctorFeeEndpoint = (doctorFeeId: string) => `dev/api/doctor-consultation-fee/${doctorFeeId}`;
export const deactivateDoctorFeeEndpoint = (doctorFeeId: string) => `dev/api/doctor-consultation-fee/${doctorFeeId}/deactivate`;
export const queryDoctorFeeEndpoint = 'dev/api/doctor-consultation-fee/query';
export const getDoctorFeeDetailsByIdEndpoint = (doctorFeeId: string) => `dev/api/doctor-consultation-fee/${doctorFeeId}`;