export const CurrentMedicationEndpoints = {
    root: (patientId: string) => `/api/v1/patients/${patientId}/current-medications`,
    item: (patientId: string, id: number) => `/api/v1/patients/${patientId}/current-medications/${id}`,
};
