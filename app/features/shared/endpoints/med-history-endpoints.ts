// #region Medical History Master Endpoints
export const createMedHistoryMasterEndpoint = () => `dev/api/med-history-master`;
export const updateMedHistoryMasterEndpoint = (medHistoryMasterId: string) => `dev/api/med-history-master/${medHistoryMasterId}`;
export const deactivateMedHistoryMasterEndpoint = (medHistoryMasterId: string) => `dev/api/med-history-master/${medHistoryMasterId}/deactivate`;
export const queryMedHistoryMastersEndpoint = () => `dev/api/med-history-master/query`;
export const getMedHistoryMasterDetailsEndpoint = (medHistoryMasterId: string) => `dev/api/med-history-master/${medHistoryMasterId}`;
// #endregion
