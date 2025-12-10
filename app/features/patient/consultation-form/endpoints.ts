// ============================================
// Patient Consultation History API Endpoints
// ============================================

// GET - Fetch all consultations for patient (Read-only view)
export const fetchPatientConsultationsEndpoint = (patientId: number) => 
    `/dev/api/api/visit-history/visithistory/${patientId}`;

// GET - Fetch single consultation details for viewing
export const fetchPatientConsultationDetailEndpoint = (patientId: number, visitId: number) => 
    `/dev/api/api/visit-history/${patientId}/${visitId}`;