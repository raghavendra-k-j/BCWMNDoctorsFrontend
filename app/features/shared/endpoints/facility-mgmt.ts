// #region Facility Endpoints
export const getFacilityDetailsEndpoint = (facilityId: string) => `dev/api/facilities/${facilityId}`;
export const createFacilityEndpoint = () => `dev/api/facilities/create`;
export const updateFacilityDetailsEndpoint = (facilityId: string) => `dev/api/facilities/${facilityId}/update`;
export const deactivateFacilityEndpoint = (facilityId: string) => `dev/api/facilities/${facilityId}/deactivate`;
export const updateFacilityLogoEndpoint = (facilityId: string) => `dev/api/facilities/${facilityId}/logo`;
export const removeFacilityLogoEndpoint = (facilityId: string) => `dev/api/facilities/${facilityId}/logo/remove`;
export const queryFacilitiesEndpoint = `/dev/api/facilities/query`;
export const getFacilityUpsertPolicyEndpoint = () => `/dev/api/facilities/upsert-policy`;
// #endregion

// #region Branch Endpoints
export const getBranchDetailsEndpoint = (facilityId: string, branchId: string) => `dev/api/facilities/${facilityId}/branches/${branchId}`;
export const createBranchEndpoint = (facilityId: string) => `/dev/api/facilities/${facilityId}/branches/create`;
export const updateBranchEndpoint = (facilityId: string, branchId: string) => `/dev/api/facilities/${facilityId}/branches/${branchId}/update`;
export const deactivateBranchEndpoint = (facilityId: string, branchId: string) => `/dev/api/facilities/${facilityId}/branches/${branchId}/deactivate`;
export const uploadBranchLogoEndpoint = (facilityId: string, branchId: string) => `/dev/api/facilities/${facilityId}/branches/${branchId}/logo`;
export const removeBranchLogoEndpoint = (facilityId: string, branchId: string) => `/dev/api/facilities/${facilityId}/branches/${branchId}/logo/remove`;
export const queryBranchesEndpoint = (facilityId: string) => `/dev/api/facilities/${facilityId}/branches/query`;
export const getBranchUpsertPolicyEndpoint = (facilityId: string) => `/dev/api/facilities/${facilityId}/branches/upsert-policy`;
// #endregion