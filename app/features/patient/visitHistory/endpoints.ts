// ============================================
// Patient Consultation History API Endpoints
// ============================================

// GET - Fetch all consultations for patient (Read-only view)
export const fetchPatientConsultationsEndpoint = (patientId: string) =>
    `/dev/api/api/visit-history/visithistory/${patientId}`;

// GET - Fetch single consultation details for viewing
export const fetchPatientConsultationDetailEndpoint = (patientId: string, visitId: string | number) =>
    `/dev/api/api/visit-history/${patientId}/${visitId}`;