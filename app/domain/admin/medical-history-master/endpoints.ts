export const getMedicalHistoryMasterEndpoint = (category?: string) => 
    `/dev/api/patient/medicalhistorymaster${category ? '/' + encodeURIComponent(category) : ''}`;

export const createMedicalHistoryMasterEndpoint = "/dev/api/patient/medicalhistorymaster";

export const updateMedicalHistoryMasterEndpoint = (id: string | number) => 
    `/dev/api/patient/medicalhistorymaster/${id}/update`;
