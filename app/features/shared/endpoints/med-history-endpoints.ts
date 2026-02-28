//#region Medical History Master Endpoints
export const createMedHistoryMasterEndpoint = () => `dev/api/med-history-master`;
export const updateMedHistoryMasterEndpoint = (medHistoryMasterId: string) => `dev/api/med-history-master/${medHistoryMasterId}`;
export const deactivateMedHistoryMasterEndpoint = (medHistoryMasterId: string) => `dev/api/med-history-master/${medHistoryMasterId}/deactivate`;
export const queryMedHistoryMastersEndpoint = () => `dev/api/med-history-master/query`;
export const getMedHistoryMasterDetailsEndpoint = (medHistoryMasterId: string) => `dev/api/med-history-master/${medHistoryMasterId}`;
export const getMaxDisplayOrderEndpoint = (category: string) => `dev/api/med-history-master/max-display-order/${category}`;
//#endregion

//#region Patient Medical History Endpoints
export const batchUpsertPatientMedHistoryEndpoint = () => `dev/api/patient-med-history/batch-upsert`;
export const queryPatientMedHistoryEndpoint = () => `dev/api/patient-med-history/query`;
export const patientVisitCategorySummaryEndpoint = (patientId: string, visitCategory: string, medHistoryCategory: string, excludeVisitId?: string) => `dev/api/patient-med-history/visit-category-summary/${patientId}/${visitCategory}/${medHistoryCategory}${excludeVisitId ? `?excludeVisitId=${excludeVisitId}` : ''}`;
//#endregion