import type { PatientId } from "@/domain/common/types/patient-id";

export const queryPatientsEndpoint = 'dev/api/v2/patients/query';
export const createPatientEndpoint = 'dev/api/v2/patients';
export const updatePatientEndpoint = (patientId: string) => `dev/api/v2/patients/${patientId}`;
export const getPatientDetailByIdEndpoint = (id: PatientId) => `dev/api/v2/patients/${id}`;
