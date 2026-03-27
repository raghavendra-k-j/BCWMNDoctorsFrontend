import { buildRouteUrl } from "../utils/route-utils";

export const patientLoginRoute = "/patient-login";
export const adminLoginRoute = "/admin-login";
export const accountSetupRoute = "/account-setup";
export const accountSetupV2Route = "/account-setup-v2/:accountSetupId";
export const forgotPasswordRoute = "/forgot-password";
export const changePasswordRoute = "/change-password";
export const tokenLoginRoute = "/token-login";

export const buildAccountSetupV2Route = (accountSetupId: string) => buildRouteUrl(accountSetupV2Route, { pathParams: { accountSetupId } });
export const twoFaRoute = "/two-fa";
