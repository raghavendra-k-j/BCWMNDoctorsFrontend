export const updateWebpageEndpoint = (facilityId: string, webpageId: string) => `dev/api/v2/facilities/${facilityId}/webpages/${webpageId}/update`;
export const getWebpageByIdEndpoint = (facilityId: string, webpageId: string) => `dev/api/v2/facilities/${facilityId}/webpages/${webpageId}`;
export const getWebpageBySlugEndpoint = (facilityId: string, webpageSlug: string) => `dev/api/v2/facilities/${facilityId}/webpages/slug/${webpageSlug}`;
