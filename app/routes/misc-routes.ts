import { route } from "@react-router/dev/routes";

// Admin Master Data Routes
export const adminMasterDataRoutes = [
  route(
    "master-data/medical-history",
    "./features/admin/mastermgmt/med-history/page.tsx",
    { id: "admin-master-medical-history" },
  ),
];

// Site Not Found Route
export const siteNotFoundRoute = route("*", "./features/site/not-found/page.tsx", {
  id: "site-not-found",
});

// Dev / Sandbox Routes
export const devRoutes = [
  route("dev/pickers", "./features/dev/pickers/page.tsx", { id: "dev-pickers" }),
];

// Independent Web App Routes
export const independentRoutes = [
route("meeting/:meetingLink", "./features/meeting/page.tsx", {
    id: "independent-meeting",
  }),
  route(
    "pay/appointments/:appointmentId",
    "./features/common/apptmgmt/pg/page.tsx",
    { id: "independent-payment" },
  ),
];
