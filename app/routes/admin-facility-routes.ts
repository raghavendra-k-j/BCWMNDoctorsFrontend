import { route } from "@react-router/dev/routes";

export const adminFacilityRoutes = [
  // Application Config
  route("application-config", "./features/admin/application-config/page.tsx", {
    id: "admin-facility-app-config",
  }),
  route("configurations", "./features/admin/configmgmt/list/page.tsx", {
    id: "admin-facility-configs-list",
  }),

  // Facility Settings
  route("facility-settings", "./features/admin/facilitymgmt/upsert/page.tsx", {
    id: "admin-facility-settings",
  }),

  // Facility List & Management
  route("facilities", "./features/admin/facilitymgmt/list/page.tsx", {
    id: "admin-facility-list",
  }),
  route("facilities/new", "./features/admin/facilitymgmt/upsert/page.tsx", {
    id: "admin-facility-new",
  }),
  route("facilities/:facilityId/edit", "./features/admin/facilitymgmt/upsert/page.tsx", {
    id: "admin-facility-edit",
  }),

  // Facility Unavailability
  route("facility-unavailability", "./features/admin/facility-unavailability/page.tsx", {
    id: "admin-facility-unavailability",
  }),

  // Branch Routes (Facility-specific)
  route("facilities/:facilityId/branches", "./features/admin/branchmgmt/list/page.tsx", {
    id: "admin-facility-branches-list",
  }),
  route("facilities/:facilityId/branches/new", "./features/admin/branchmgmt/upsert/page.tsx", {
    id: "admin-facility-branch-new",
  }),
  route("facilities/:facilityId/branches/:branchId/edit", "./features/admin/branchmgmt/upsert/page.tsx", {
    id: "admin-facility-branch-edit",
  }),

  // Branch Routes (Standalone)
  route("branches", "./features/admin/branchmgmt/list/page.tsx", {
    id: "admin-branch-list",
  }),
  route("branches/new", "./features/admin/branchmgmt/upsert/page.tsx", {
    id: "admin-branch-new",
  }),
  route("branches/:branchId/edit", "./features/admin/branchmgmt/upsert/page.tsx", {
    id: "admin-branch-edit",
  }),
];
