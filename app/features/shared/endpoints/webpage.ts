export const updateWebpageEndpoint = (facilityId: string, webpageId: string) => `dev/api/facilities/${facilityId}/webpages/${webpageId}/update`;
export const getWebpageByIdEndpoint = (facilityId: string, webpageId: string) => `dev/api/facilities/${facilityId}/webpages/${webpageId}`;
export const getWebpageBySlugEndpoint = (facilityId: string, webpageSlug: string) => `dev/api/facilities/${facilityId}/webpages/slug/${webpageSlug}`;
export const getConsentDocumentEndpoint = (facilityId: string, userType: string) => `dev/api/facilities/${facilityId}/webpages/consent-document?userType=${userType}`;