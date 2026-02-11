export const medicalHistoryMasterEndpoint = (category: string) => `dev/api/patient/medicalhistorymaster/${encodeURIComponent(category)}`;
export const medicalHistoryMasterPastMedicalHistoryEndpoint = medicalHistoryMasterEndpoint("Past Medical History");
export const medicalHistoryMasterFamilyHistoryEndpoint = medicalHistoryMasterEndpoint("Family History");
export const medicalHistoryMasterSurgicalHistoryEndpoint = medicalHistoryMasterEndpoint("Surgical History");
export const medicalHistoryMasterPersonalHistoryEndpoint = medicalHistoryMasterEndpoint("Personal History");
export const medicalHistoryMasterDrugAllergiesEndpoint = medicalHistoryMasterEndpoint("Drug Allergies");