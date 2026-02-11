// ============================================
// Patient Consultation History API Endpoints
// ============================================

// GET - Fetch all consultations for patient (API 5)
export const fetchPatientConsultationsEndpoint = (patientId: string, visitType: string) =>
    `/dev/api/api/visit-history/visithistory/${patientId}/${visitType}`;

// GET - Fetch single consultation details for viewing (API 4)
export const fetchPatientConsultationDetailEndpoint = (patientId: string, visitId: string | number) =>
    `/dev/api/api/visit-history/${patientId}/${visitId}`;