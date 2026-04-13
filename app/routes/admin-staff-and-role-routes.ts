import { index, route } from "@react-router/dev/routes";

export const adminStaffAndRoleRoutes = [
  // My Profile
  route("my-profile", "./features/admin/my-profile/layout.tsx", {
    id: "admin-my-profile",
  }, [
    index("./features/admin/my-profile/redirect.tsx", {
      id: "admin-my-profile-index",
    }),
    route("profile", "./features/admin/my-profile/profile/page.tsx", {
      id: "admin-my-profile-profile",
    }),
  ]),

  // Roles
  route("roles", "./features/admin/rolemgmt/list/page.tsx", {
    id: "admin-staff-role-list",
  }),

  // Staff
  route("staffs", "./features/admin/staffmgmt/layout.tsx", {
    id: "admin-staff-layout",
  }, [
    index("./features/admin/staffmgmt/list/page.tsx", {
      id: "admin-staff-list",
    }),
    route("new", "./features/admin/staffmgmt/new/page.tsx", {
      id: "admin-staff-new",
    }),
    route(":staffId", "./features/admin/staffmgmt/details/layout.tsx", {
      id: "admin-staff-details-layout",
    }, [
      index("./features/admin/staffmgmt/details/redirect.tsx", {
        id: "admin-staff-details-index",
      }),
      route("profile", "./features/admin/staffmgmt/profile/view.tsx", {
        id: "admin-staff-profile",
      }),
      route("availability", "./features/admin/staffmgmt/doctor-availability/page.tsx", {
        id: "admin-staff-availability",
      }),
      route("unavailability", "./features/admin/staffmgmt/doctor-unavailability/page.tsx", {
        id: "admin-staff-unavailability",
      }),
    ]),
  ]),

  // Doctors
  route("doctors", "./features/admin/staffmgmt/layout.tsx", {
    id: "admin-doctor-layout",
  }, [
    index("./features/admin/staffmgmt/list/page.tsx", {
      id: "admin-doctor-list",
    }),
    route("new", "./features/admin/staffmgmt/new/page.tsx", {
      id: "admin-doctor-new",
    }),
  ]),
];
