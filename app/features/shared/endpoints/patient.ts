// -----------------------------------------
// Lab Records Endpoints
// -----------------------------------------

export const getAllLabRecordsEndpoint = (visWomanId: number) =>
  `dev/api/labRecord/allobstetrichistoryforwomanId/${visWomanId}`;
export const getuserprofiledetailsEndpoint = (patientId: number) =>`/dev/api/v2/patients/${patientId}`;
//export const fetchMedicalHistoryEndpoint = (patientId: number) =>`/dev/api/patients/medicalhistory/${patientId}`;
// src/features/shared/endpoints/patient.ts (add to existing file)
export const getMedicalHistoryEndpoint = (patientId: number): string => `/dev/api/patients/medicalhistory/${patientId}`;
export const getObstetricHistoryEndpoint = (patientId: number): string =>`/dev/api/patients/obstetrichistory/${patientId}`;
export const getObstetricSummaryEndpoint = (patientId: number): string =>`/dev/api/patients/obstetricsummary/${patientId}`;
export const getAllAppointments = '/dev/api/v2/appointments/query';
