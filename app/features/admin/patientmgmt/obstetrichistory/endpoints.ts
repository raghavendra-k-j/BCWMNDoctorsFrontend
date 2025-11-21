// GET - Fetch obstetric summary by patientId
export const getObstetricSummaryEndpoint = (patientId: number) => 
    `/dev/api/patients/obstetricsummary/${patientId}`;


// POST - Createe obstetric summary
export const createObstetricSummaryEndpoint = () => 
    `/dev/api/patients/obstetricsummary`;

// GET - Fetch obstetric history by patientId
export const getObstetricHistoryEndpoint = (patientId: number) => 
    `/dev/api/patients/obstetrichistory/${patientId}`;

// POST - Createe obstetric history
export const createObstetricHistoryEndpoint = () => 
    `/dev/api/patients/obstetrichistory`;