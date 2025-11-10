// Facility management endpoints
export const queryFacilitiesEndpoint = 'dev/api/facilities/query';
export const getFacilityDetailByIdEndpoint = (id: number) => `dev/api/facilities/${id}`;
export const createFacilityEndpoint = 'dev/api/facilities';

// ✅ Updated as per backend spec
export const updateFacilityEndpoint = `http://localhost:8080/facilities`;
export const updateFacilityStatusEndpoint = (id: number) => `dev/api/facilities/${id}/update-status`;

// ✅ Correct Logo upload endpoint
export const uploadFacilityLogoEndpoint = (id: number) =>
  `http://localhost:8080/facilities/${id}/logo`;
