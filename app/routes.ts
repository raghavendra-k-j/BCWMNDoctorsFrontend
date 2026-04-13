import {
  type RouteConfig,
  layout,
  route,
} from "@react-router/dev/routes";

// Import route modules
import { authRoutes } from "./routes/auth-routes";
import { siteRoutes } from "./routes/site-routes";
import { patientRoutes } from "./routes/patient-routes";
import { adminNotificationRoutes } from "./routes/admin-notification-routes";
import { adminFacilityRoutes } from "./routes/admin-facility-routes";
import { adminStaffAndRoleRoutes } from "./routes/admin-staff-and-role-routes";
import { adminCommonRoutes } from "./routes/admin-common-routes";
import { adminAppointmentRoutes } from "./routes/admin-appt-routes";
import { adminPatientRoutes } from "./routes/admin-patient-routes";
import { adminMasterDataRoutes, siteNotFoundRoute, independentRoutes, devRoutes } from "./routes/misc-routes";

// Combined admin routes
const adminRoutes = [
  route("admin", "./features/admin/root/view.tsx", [
    layout("./features/admin/layout/view.tsx", { id: "admin-layout" }, [
      ...adminCommonRoutes,
      ...adminStaffAndRoleRoutes,
      ...adminAppointmentRoutes,
      ...adminPatientRoutes,
      ...adminNotificationRoutes,
      ...adminFacilityRoutes,
      ...adminMasterDataRoutes,
    ]),
  ]),
];

// Webapp routes (auth + patient + admin)
const webappRoutes = [...authRoutes, ...patientRoutes, ...adminRoutes];

export default [
  // App Shell
  layout("./features/app-shell/shell.tsx", [
    // Site Shell
    layout("./features/site-shell/shell.tsx", [...siteRoutes, siteNotFoundRoute]),

    // Webapp Shell
    layout("./features/webapp-shell/shell.tsx", webappRoutes),

    // Independent Web App Routes
    ...independentRoutes,

    // Dev / Sandbox Routes
    ...devRoutes,
  ]),
] satisfies RouteConfig;
