// ============================================
// Consultation Form API Endpoints
// ============================================

// POST - Create new consultation (API 1)
export const createConsultationEndpoint = () =>
    `/dev/api/api/visit-history`;

// POST - Update existing consultation (API 2)
export const updateConsultationEndpoint = (patientId: string, visitId: number) =>
    `/dev/api/api/visit-history/${patientId}/${visitId}/update`;

// GET - Fetch visit number for patient (API 3)
export const fetchVisitNumberEndpoint = (patientId: string) =>
    `/dev/api/api/visit-history/${patientId}`;

// GET - Fetch consultation by visit history ID (API 4)
export const fetchConsultationByVisitIdEndpoint = (patientId: string, visitId: number) =>
    `/dev/api/api/visit-history/${patientId}/${visitId}`;

// GET - Fetch all consultations for patient (API 5)
export const fetchAllConsultationsEndpoint = (patientId: string, visitType: string) =>
    `/dev/api/api/visit-history/visithistory/${patientId}/${visitType}`;

// GET - Fetch appointment ID for patient (API 6)
export const fetchAppointmentIdEndpoint = (patientId: string) =>
    `/dev/api/api/visit-history/appointment/${patientId}`;