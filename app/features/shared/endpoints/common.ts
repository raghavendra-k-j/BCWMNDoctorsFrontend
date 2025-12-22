export const startupEndpoint = (facilityId: number) => `dev/api/config/facility-config?facilityId=${facilityId}`;



export const staffLoginEndpoint = 'dev/api/auth/staff/login';
export const staffLogoutEndpoint = 'dev/api/auth/staff/logout';
export const staffMeEndpoint = 'dev/api/auth/staff/me';

export const patientLoginEndpoint = 'dev/api/auth/patient/login';
export const patientLogoutEndpoint = 'dev/api/auth/patient/logout';
export const patientMeEndpoint = 'dev/api/auth/patient/me';

export const applicationconfigload = `/dev/api/api/config/load`;
export const applicationconfigsave = `/dev/api/api/config/save`;
export const networkSpeedTestUploadEndpoint = '/dev/api/network-speed/upload-test';
export const networkSpeedTestDownloadEndpoint = '/dev/api/network-speed/download-test';
export const getOnboardingContextDataEndpoint = (token: string) => `/dev/api/onboarding/context/${token}`;

// Account Setup endpoints
export const getAccountSetupDataEndpoint = (token: string, facilityId: number) => `/dev/api/account-setup/tokens/${token}?facilityId=${facilityId}`;
export const completeAccountSetupEndpoint = '/dev/api/account-setup/complete';

// Identity Verification endpoints
export const initiateEmailVerificationEndpoint = '/dev/api/identity/verify/email/initiate';
export const confirmEmailVerificationEndpoint = '/dev/api/identity/verify/email/confirm';
export const initiatePhoneVerificationEndpoint = '/dev/api/identity/verify/phone/initiate';
export const confirmPhoneVerificationEndpoint = '/dev/api/identity/verify/phone/confirm';

// Password Reset endpoints
export const initiatePasswordResetEndpoint = '/dev/api/password-reset/initiate';
export const resendPasswordResetOtpEndpoint = '/dev/api/password-reset/resend';
export const verifyPasswordResetOtpEndpoint = '/dev/api/password-reset/verify-otp';
export const resetPasswordEndpoint = '/dev/api/password-reset/reset';

export const getUserOnboardingStatusEndpoint = "dev/api/onboarding-status";