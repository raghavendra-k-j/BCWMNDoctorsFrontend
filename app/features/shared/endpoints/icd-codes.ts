export const queryIcdCodesEndpoint = "dev/api/icd-codes/query";
export const getIcdCodeByIcdCodeIdEndpoint = (icdCodeId: string) => `dev/api/icd-codes/${icdCodeId}`;
export const getIcdCodeByIcdCodeEndpoint = (icdCode: string) => `dev/api/icd-codes/code/${icdCode}`;
