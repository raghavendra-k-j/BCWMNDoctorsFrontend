export const getFacilityDetailsEndpoint = (facilityId: string) => `dev/api/v2/facilities/${facilityId}`;
export const updateFacilityDetailsEndpoint = (facilityId: string) => `dev/api/v2/facilities/${facilityId}`;
export const updateFacilityLogoEndpoint = (facilityId: string) => `dev/api/v2/facilities/${facilityId}/logo`;
export const getFacilitiesEndpoint = `/dev/api/v2/facilities/search`;
export const createFacilityEndpoint = () => `dev/api/v2/facilities`;
export const deleteFacilityEndpoint = (facilityId: string) => `dev/api/v2/facilities/${facilityId}/delete`;
export const createBranchEndpoint = () => '/dev/api/facilitybranch';
export const getbranchDetailsEndpoint = `/dev/api/facilitybranch/search`;
export const getBranchesByFacilityIdEndpoint = (facilityId: number | string) => `/dev/api/facilitybranch/${facilityId}/branches`;