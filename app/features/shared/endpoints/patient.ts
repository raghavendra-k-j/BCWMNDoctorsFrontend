// -----------------------------------------
// Lab Records Endpoints
// -----------------------------------------

export const getAllLabRecordsEndpoint = (visWomanId: number) =>
  `dev/api/labRecord/allobstetrichistoryforwomanId/${visWomanId}`;
export const getuserprofiledetailsEndpoint = (patientId: string) => `/dev/api/v2/patients/${patientId}`;
//export const fetchMedicalHistoryEndpoint = (patientId: number) =>`/dev/api/patients/medicalhistory/${patientId}`;
// src/features/shared/endpoints/patient.ts (add to existing file)
export const getMedicalHistoryEndpoint = (patientId: string) => `/dev/api/patients/medicalhistory/${patientId}`;
export const getObstetricHistoryEndpoint = (patientId: string): string => `/dev/api/patients/obstetrichistory/${patientId}`;
export const getObstetricSummaryEndpoint = (patientId: string) => `/dev/api/patients/obstetricsummary/${patientId}`;
export const getAllAppointments = '/dev/api/v2/appointments/query';

//upload reports endpoints
export const getLabReportById = (appointmentId: string) => `/dev/api/patient/patientuploadedreport/patientuploadedreport/${appointmentId}`;
//export const uploadLabReporttoServer = (hospitalNo:string)=>`dev/api/patient/patientuploadedreport/upload/${hospitalNo}`;
export const uploadLabReporttoServer = (patientId: string, reportType: string) => `dev/api/patient/patientuploadedreport/upload/${patientId}/${reportType}`;
export const createPatientUploadedReportEndpoint = `/dev/api/patient/patientuploadedreport`;
export const editPatientUploadedReportEndpoint = (id: number) => `/dev/api/patient/patientuploadedreport/${id}/update`;
export const deletePatientUploadedReportEndpoint = (id: number) => `/dev/api/patient/patientuploadedreport/${id}/delete`;
export const downloadPatientReportEndpoint = (reportId: number) => `/dev/api/patient/patientuploadedreport/viewreport/${reportId}`;
export const getPatientUploadedReportDetailsEndpoint = (patientId: string, reportUploadedReportId: number) => `/dev/api/patient/patientuploadedreport/${patientId}/${reportUploadedReportId}`;