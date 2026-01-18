export const PatientUploadedReportEndpoints = {
  getReportsByAppointmentId: (appointmentId: number | string) =>
    `/dev/api/patient/patientuploadedreport/patientuploadedreport/${appointmentId}`,
  viewReport: (reportId: number | string) =>
    `/dev/api/patient/patientuploadedreport/viewreport/${reportId}`,
};
