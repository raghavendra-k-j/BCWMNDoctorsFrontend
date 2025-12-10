// ============================================
// Appointment Details API Endpoints
// ============================================

/**
 * GET - Fetch appointment details for a patient
 * Returns: { appointmentId, patientId, aptDate, status, startTime, consultationType, amount, paymentStatus }
 */
export const fetchAppointmentDetailsEndpoint = (patientId: number) => 
    `/dev/api/api/visit-history/appointment/${patientId}`;

/**
 * GET - Fetch patient uploaded reports for an appointment
 * Returns: Array of report objects with reportUrl, reportType, description, etc.
 */
export const fetchPatientReportsEndpoint = (appointmentId: number) => 
    `/dev/api/patient/patientuploadedreport/patientuploadedreport/${appointmentId}`;