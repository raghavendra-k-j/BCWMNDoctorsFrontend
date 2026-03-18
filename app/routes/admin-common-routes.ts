import { index, route } from "@react-router/dev/routes";

export const adminCommonRoutes = [
  // Home & Dashboard
  index("./features/admin/home/redirect.tsx"),
  route("home", "./features/admin/home/page.tsx", {
    id: "admin-home",
  }),
  route("dashboard", "./features/admin/homepage/page.tsx", {
    id: "admin-dashboard",
  }),

  // Demo Form
  route("demo-form", "./features/transcribe/demo-form/page.tsx", {
    id: "admin-demo-form",
  }),
];
