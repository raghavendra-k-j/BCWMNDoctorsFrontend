// GET - Fetch obstetric summary by patientId
export const getObstetricSummaryEndpoint = (patientId: number) => 
    `/dev/api/patients/obstetricsummary/${patientId}/query`;


// POST - Create obstetric summary
export const createObstetricSummaryEndpoint = () => 
    `/dev/api/patients/obstetricsummary`;


// PUT - Update obstetric summary
export const updateObstetricSummaryEndpoint = (patientId: number) => 
    `/dev/api/patients/obstetricsummary/${patientId}/update`;

// GET - Fetch obstetric history by patientId
export const getObstetricHistoryEndpoint = (patientId: number) => 
    `/dev/api/patients/obstetrichistory/${patientId}`;


// POST - Create obstetric history
export const createObstetricHistoryEndpoint = () => 
    `/dev/api/patients/obstetrichistory`;