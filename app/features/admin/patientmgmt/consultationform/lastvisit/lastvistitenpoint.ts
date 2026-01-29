// ============================================
// Last Visit Status API Endpoints
// ============================================

/**
 * GET - Fetch last visit history with prescriptions and investigations
 * Returns: { visitHistoryEntity: {...}, prescriptions: [...], investigations: [...] }
 */
export const fetchLastVisitEndpoint = (patientId: string, visitId: number) =>
    `/dev/api/api/visit-history/${patientId}/${visitId}`;