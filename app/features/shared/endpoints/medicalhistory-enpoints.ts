// GET - Fetch medical history by patientId
export const getMedicalHistoryEndpoint = (patientId: number) => 
    `/dev/api/patients/medicalhistory/${patientId}`;

// POST - Create medical history
export const createMedicalHistoryEndpoint = () => 
    `/dev/api/patients/medicalhistory`;

// PATCH/POST - Update medical history for a patient
export const updateMedicalHistoryEndpoint = (patientId: number) =>
    `/dev/api/patients/medicalhistory/${patientId}/update`;