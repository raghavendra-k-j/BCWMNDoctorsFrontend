import { route } from "@react-router/dev/routes";

export const commonAuthRoutes = [
  route("account-setup", "./features/auth/account-setup/page.tsx", {
    id: "common-auth-account-setup",
  }),
  route("account-setup-v2/:accountSetupId", "./features/auth/account-setup-v2/page.tsx", {
    id: "common-auth-account-setup-v2",
  }),
  route("forgot-password", "./features/auth/forgot-password/page.tsx", {
    id: "common-auth-forgot-password",
  }),
  route("forgot-pass", "./features/auth/forgot-pass/page.tsx", {
    id: "common-auth-forgot-pass",
  }),
  route("change-password", "./features/auth/change-password/page.tsx", {
    id: "common-auth-change-password",
  }),
  route("token-login", "./features/auth/token-login/page.tsx", {
    id: "common-auth-token-login",
  }),
];
