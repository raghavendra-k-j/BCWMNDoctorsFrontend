export const getDoctorFeeByApptTypeEndpoint = (doctorId: string, apptTypeId: string) => `dev/api/doctor-consultation-fees/${doctorId}/appt-type/${apptTypeId}`;
export const createDoctorFeeEndpoint = 'dev/api/doctor-consultation-fees';
export const updateDoctorFeeEndpoint = (doctorFeeId: string) => `dev/api/doctor-consultation-fees/${doctorFeeId}`;
export const deactivateDoctorFeeEndpoint = (doctorFeeId: string) => `dev/api/doctor-consultation-fees/${doctorFeeId}/deactivate`;
export const queryDoctorFeeEndpoint = 'dev/api/doctor-consultation-fees/query';
export const getDoctorFeeDetailsByIdEndpoint = (doctorFeeId: string) => `dev/api/doctor-consultation-fees/${doctorFeeId}`;