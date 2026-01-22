// GET - Get pregnancy by patient ID
export const getPregnancyByPatientIdEndpoint = (patientId: number | string) => 
    `/dev/api/patients/currentpregnancy/${patientId}`;

// POST - Create a new pregnancy
export const createPregnancyEndpoint = () => 
    `/dev/api/patients/currentpregnancy`;

// POST - Update existing pregnancy
export const updatePregnancyEndpoint = (patientId: string, patientPregId: number) => 
    `/dev/api/patients/currentpregnancy/${patientId}/${patientPregId}/update`;