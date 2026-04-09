import type { UserType } from "@/domain/common/models/user-type";





export const startupEndpoint = (facilityId: number) =>
  `dev/api/config/facility-config?facilityId=${facilityId}`;
export const pgUiConfigDataEndpoint = (facilityId: string) =>
  `dev/api/config/${facilityId}/pg-ui-data`;

//#region Auth Endpoints
export const authPreflightEndpoint = (facilityId: string, userType: string, identifier: string) =>`dev/api/auth/auth-preflight?facilityId=${facilityId}&userType=${encodeURIComponent(userType)}&identifier=${encodeURIComponent(identifier)}`;
export const authLoginEndpoint = "dev/api/auth/login";
export const authLogoutEndpoint = "dev/api/auth/logout";
export const authMeEndpoint = "dev/api/auth/me";
//#endregion

export const staffTokenLoginEndpoint = "dev/api/auth/staff/token-login";

export const checkAccountEndpoint = "dev/api/auth/check-account";


export const patientTokenLoginEndpoint = "dev/api/auth/patient/token-login";


export const applicationconfigload = `/dev/api/api/config/load`;
export const applicationconfigsave = `/dev/api/api/config/save`;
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

//#region Multi-Step Account Setup
export const initiateAccountSetupEndpoint = "dev/api/account-setup/init";
export const initiateAccountSetupVerificationEndpoint = "dev/api/account-setup/verification/init";
export const resendAccountSetupOtpEndpoint = "dev/api/account-setup/verification/resend";
export const verifyAccountSetupOtpEndpoint = "dev/api/account-setup/verification/verify";
export const skipAccountSetupVerificationEndpoint = "dev/api/account-setup/verification/skip";
export const getAccountSetupStateEndpoint = (accountSetupId: string) => `dev/api/account-setup/${accountSetupId}/state`;
export const setAccountSetupPasswordEndpoint = (accountSetupId: string) => `dev/api/account-setup/${accountSetupId}/password`;
export const setupDoctorProfileEndpoint = (accountSetupId: string) => `dev/api/account-setup/${accountSetupId}/doctor-profile`;
export const getDoctorProfilePrefillEndpoint = (accountSetupId: string) => `dev/api/account-setup/${accountSetupId}/doctor-profile/prefill`;
//#endregion

