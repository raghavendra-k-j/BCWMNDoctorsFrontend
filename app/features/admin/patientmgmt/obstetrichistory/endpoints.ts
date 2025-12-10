// GET - Fetch obstetric summary by patientId
export const getObstetricSummaryEndpoint = (patientId: number) => 
    `/dev/api/patients/obstetricsummary/${patientId}`;


// POST - Create obstetric summary
export const createObstetricSummaryEndpoint = () => 
    `/dev/api/patients/obstetricsummary`;


//  - Update obstetric summary
export const updateObstetricSummaryEndpoint = (patientId: number) => 
    `/dev/api/patients/obstetricsummary/${patientId}/update`;

// GET - Fetch obstetric history by patientId
export const getObstetricHistoryEndpoint = (patientId: number) => 
    `/dev/api/patients/obstetrichistory/${patientId}`;


// POST - Create obstetric history
export const createObstetricHistoryEndpoint = () => 
    `/dev/api/patients/obstetrichistory`;

// Update obstetric history
export const updateObstetricHistoryEndpoint = (patientId: number, pregnancyNo: number) => 
    `/dev/api/patients/obstetrichistory/${patientId}/${pregnancyNo}/update`;