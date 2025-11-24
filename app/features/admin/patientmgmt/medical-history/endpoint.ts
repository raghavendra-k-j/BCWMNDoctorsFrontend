// GET - Fetch medical history by patientId
export const getMedicalHistoryEndpoint = (patientId: number) => 
    `/dev/api/patients/medicalhistory/${patientId}`;

// POST - Create/Update medical history
export const createMedicalHistoryEndpoint = () => 
    `/dev/api/patients/medicalhistory`;