// GET - Fetch obstetric summary by patientId
export const getObstetricSummaryEndpoint = (patientId: string) =>
    `/dev/api/patients/obstetricsummary/${patientId}`;


// POST - Create obstetric summary
export const createObstetricSummaryEndpoint = () =>
    `/dev/api/patients/obstetricsummary`;


//  - Update obstetric summary
export const updateObstetricSummaryEndpoint = (patientId: string) =>
    `/dev/api/patients/obstetricsummary/${patientId}/update`;

//7feb
// GET - Fetch obstetric history by patientId
export const getObstetricHistoryEndpoint = (patientId: string) =>
    `/dev/api/patients/obstetrichistory/${patientId}`;


// POST - Create obstetric history
export const createObstetricHistoryEndpoint = () =>
    `/dev/api/patients/obstetrichistory`;

// Update obstetric history
export const updateObstetricHistoryEndpoint = (patientId: string, pregnancyNo: number) =>
    `/dev/api/patients/obstetrichistory/${patientId}/${pregnancyNo}/update`;

// GET - Fetch conditions
export const getConditionsEndpoint = (applicable: string, type: string) =>
    `/dev/api/conditions/${applicable}/${type}`;