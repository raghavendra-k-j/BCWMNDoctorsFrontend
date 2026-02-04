export const getVisitNumberEndpoint = (patientId: number | string) => `/dev/api/patient/gynaecologicalvisit/${patientId}`;
export const createVisitEndpoint = `/dev/api/patient/gynaecologicalvisit`;
export const updateVisitEndpoint = (patientId: string, visitId: string) => `/dev/api/patient/gynaecologicalvisit/${patientId}/${visitId}/update`;
export const getVisitHistoryEndpoint = (patientId: number | string) => `/dev/api/patient/gynaecologicalvisit/visithistory/${patientId}`;


export const getVisitDetailsEndpoint = (patientId: number | string, visitId: number | string) => `/dev/api/patient/gynaecologicalvisit/${patientId}/${visitId}`;

export const getPatientDetailsEndpoint = (patientId: string) => `/dev/api/v2/patients/${patientId}`;
export const getPreviousDiagnosisEndpoint = (patientId: string, visitId: number | string) => `/dev/api/patient/gynaecologicalvisit/${patientId}/${visitId}/previousdiagnosis`;
export const getDiagnosisFlowEndpoint = (patientId: string, visitId: number | string) => `/dev/api/patient/gynaecologicalvisit/${patientId}/${visitId}/diagnosis-flow?visitId=${visitId}`;
export const getActiveDiagnosisEndpoint = (patientId: string) => `/dev/api/patient/gynaecologicalvisit/${patientId}/activediagnosis`;
export const getDiagnosisConditionsEndpoint = (applicable: string, type: string) => `/dev/api/conditions/${applicable}/${type}`;
