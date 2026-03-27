import { route } from "@react-router/dev/routes";
import { commonAuthRoutes } from "./common-auth-routes";

export const authRoutes = [
  route("admin-login", "./features/auth/login/staff-login.tsx", {
    id: "auth-admin-login",
  }),
  route("patient-login", "./features/auth/login/patient-login.tsx", {
    id: "auth-patient-login",
  }),
  ...commonAuthRoutes,
  route("patient-signup", "./features/patient/self-registration/page.tsx", {
    id: "auth-patient-signup",
  }),
  route("two-fa", "./features/auth/two-fa/page.tsx", {
    id: "auth-two-fa",
  }),
];
