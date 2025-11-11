// Facility management endpoints
export const getCurrentFacilityEndpoint = 'dev/api/facilities/current';
export const updateFacilityEndpoint = (id: number) => `dev/api/facilities/${id}/update`;
export const updateFacilityLogoEndpoint = (id: number) => `dev/api/facilities/${id}/logo`;
export const removeFacilityLogoEndpoint = (id: number) => `dev/api/facilities/${id}/logo`;
