export const startupEndpoint = (facilityId: number) =>
  `dev/api/config/facility-config?facilityId=${facilityId}`;
export const pgUiConfigDataEndpoint = (facilityId: string) =>
  `dev/api/config/${facilityId}/pg-ui-data`;

export const staffLoginEndpoint = "dev/api/auth/staff/login";
export const staffLogoutEndpoint = "dev/api/auth/staff/logout";
export const staffMeEndpoint = "dev/api/auth/staff/me";
export const staffTokenLoginEndpoint = "dev/api/auth/staff/token-login";

export const patientLoginEndpoint = "dev/api/auth/patient/login";
export const patientLogoutEndpoint = "dev/api/auth/patient/logout";
export const patientMeEndpoint = "dev/api/auth/patient/me";
export const patientTokenLoginEndpoint = "dev/api/auth/patient/token-login";

export const applicationconfigload = `/dev/api/api/config/load`;
export const applicationconfigsave = `/dev/api/api/config/save`;
export const networkSpeedTestUploadEndpoint =
  "/dev/api/network-speed/upload-test";
export const networkSpeedTestDownloadEndpoint =
  "/dev/api/network-speed/download-test";
export const getOnboardingContextDataEndpoint = (token: string) =>
  `/dev/api/onboarding/context/${token}`;

// Account Setup endpoints
export const getAccountSetupDataEndpoint = (
  token: string,
  facilityId: number,
) => `/dev/api/account-setup/tokens/${token}?facilityId=${facilityId}`;
export const completeAccountSetupEndpoint = "/dev/api/account-setup/complete";

//#region Onboarding Endpoints
export const getUserOnboardingStatusEndpoint =
  "dev/api/account-setup/onboarding-status";

//#region Change Password Endpoints
export const staffChangePasswordEndpoint = "dev/api/auth/staff/change-password";
export const patientChangePasswordEndpoint =
  "dev/api/auth/patient/change-password";
