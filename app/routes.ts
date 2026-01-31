import {
  type RouteConfig,
  index,
  layout,
  route,
} from "@react-router/dev/routes";
import { adminAppointmentRoutes } from "./routes/appt-routes";
import { adminPatientRoutes } from "./routes/patient-routes";

// Site routes
const siteRoutes = [
  index("./features/site/home/page.tsx"),
  route("pages/:slug", "./features/site/webpage/page.tsx"),
];

// Auth routes
const authRoutes = [
  route("admin-login", "./features/auth/staff-login/page.tsx"),
  route("patient-login", "./features/auth/patient-login/page.tsx"),
  route("account-setup", "./features/auth/account-setup/page.tsx"),
  route("forgot-password", "./features/auth/forgot-password/page.tsx"),
  route("forgot-pass", "./features/auth/forgot-pass/page.tsx"),
  route("patient-signup", "./features/patient/self-registration/page.tsx"),
  route("token-login", "./features/auth/token-login/page.tsx"),
];

// Patient home routes
const patientHomeRoutes = [
  index("./features/patient/home/redirect.tsx"),
  route("home", "./features/patient/home/page.tsx"),
];

// Patient appointment routes
const patientApptRoutes = [
  route("appointments", "./features/patient/appointments/page.tsx"),
  route(
    "appointments/:apptId",
    "./features/patient/appointments/details/view.tsx",
  ),
];

// Patient profile routes
const patientProfileRoutes = [
  route("profile", "./features/patient/profile/page.tsx", [
    route("overview", "./features/patient/profile/profilecontent.tsx"),
    route(
      "medical-history",
      "./features/patient/profile/medicalhistorycontent.tsx",
    ),
    route("obstetric-history", "./features/patient/profile/obstrichistory.tsx"),
  ]),
  route("me", "./features/patient/my-profile/page.tsx"),
];

// Patient records routes
const patientRecordsRoutes = [
  route("visits", "./features/patient/visits/page.tsx"),
  route("lab-records", "./features/patient/lab-records/page.tsx"),
  route("consultation-form", "./features/patient/consultation-form/page.tsx", {
    id: "patient-consultation-form-redirect",
  }),
  route(
    "consultation-form/:patientId",
    "./features/patient/consultation-form/with-id.tsx",
    { id: "patient-consultation-form-view" },
  ),
  route(
    "consultation-form/:patientId/add",
    "./features/patient/consultation-form/with-id.tsx",
    { id: "patient-consultation-form-add" },
  ),
  route(
    "consultation-form/:patientId/edit/:consultationId",
    "./features/patient/consultation-form/with-id.tsx",
    { id: "patient-consultation-form-edit" },
  ),
  route("upload-report/:id", "./features/patient/uploadreports/page.tsx"),
  route("new-appointment", "./features/patient/new-appointments/page.tsx"),
  // This is the line we grabbed from the incoming changes:
  route(
    "gynaecology-records",
    "./features/patient/gynaecology-records/page.tsx",
  ),
  route(
    "patient-obstetric-history",
    "./features/patient/obs-history/page.tsx",
  ),
];

// Patient misc routes
const patientMiscRoutes = [route("faqs", "./features/patient/faq/faq.tsx")];

// Combined patient routes (matching admin structure)
const patientRoutes = [
  route("patient", "./features/patient/root/view.tsx", [
    layout("./features/patient/layout/view.tsx", { id: "patient-layout" }, [
      ...patientHomeRoutes,
      ...patientApptRoutes,
      ...patientProfileRoutes,
      ...patientRecordsRoutes,
      ...patientMiscRoutes,
    ]),
  ]),
];
// Admin routes - split into manageable sections
const adminHomeRoutes = [
  index("./features/admin/home/redirect.tsx"),
  route("home", "./features/admin/home/page.tsx"),
  route("demo-form", "./features/transcribe/demo-form/page.tsx"),
  route(
    "doctor-fee-management",
    "./features/admin/doctor-fee-management/create-edit-bulk/page.tsx",
    { id: "doctor-fee-management" },
  ),
  route(
    "doctor-fee-management-list",
    "./features/admin/doctor-fee-management/list/page.tsx",
    { id: "doctor-fee-management-list" },
  ),
  route("patient-report-upload/:id", "./features/admin/report-upload/page.tsx"),
  // route("doctordashboard", "./features/admin/doctor-dashboard/page.tsx"),
  // route("admin-dashboard", "./features/admin/admin-dashboard/admin.tsx")
  // route("patient-list", "./features/admin/home3/PatientListPage.tsx")
];

// Admin Dashboard Routes
const adminDashboardRoutes = [
  route("dashboard", "./features/admin/dashboard/page.tsx"),
];

const adminAppConfig = [
  route("application-config", "./features/admin/application-config/page.tsx"),
  route("configurations", "./features/admin/configmgmt/list/page.tsx", {
    id: "configs-list",
  }),
];

const adminStaffManagementRoutes = [
  // route("roles", "./features/admin/rolemgmt/page.tsx", { id: "roles" }),
  route(
    "roles",
    "./features/admin/rolemgmt/layout.tsx",
    {
      id: "rolemgmt-layout",
    },
    [
      index("./features/admin/rolemgmt/list/page.tsx", {
        id: "roles-list",
      }),
    ],
  ),

  route(
    "staffs",
    "./features/admin/staffmgmt/layout.tsx",
    {
      id: "staffs-layout",
    },
    [
      index("./features/admin/staffmgmt/list/page.tsx", {
        id: "staffs-list",
      }),
      route("new", "./features/admin/staffmgmt/new/page.tsx", {
        id: "new-staff",
      }),
      // route("patient-report-upload/:id", "./features/admin/report-upload/page.tsx"),
      // route("fee-management", "./features/admin/doctor-fee-management/create-edit-bulk/page.tsx",{
      //     id: "doctor-fee-management"
      // }),
      route(
        ":staffId",
        "./features/admin/staffmgmt/details/layout.tsx",
        { id: "staff-details-layout" },
        [
          index("./features/admin/staffmgmt/details/redirect.tsx", {
            id: "staff-details-index",
          }),
          route("profile", "./features/admin/staffmgmt/profile/view.tsx", {
            id: "staff-profile",
          }),
          route(
            "availability",
            "./features/admin/staffmgmt/availability/view.tsx",
            { id: "staff-availability" },
          ),
          route(
            "unavailability",
            "./features/admin/staffmgmt/unavailability/view.tsx",
            { id: "staff-unavailability" },
          ),
        ],
      ),
    ],
  ),

  route(
    "doctors",
    "./features/admin/staffmgmt/layout.tsx",
    {
      id: "doctors-shell",
    },
    [
      index("./features/admin/staffmgmt/list/page.tsx", {
        id: "doctors-list",
      }),
      route("new", "./features/admin/staffmgmt/new/page.tsx", {
        id: "new-doctor",
      }),
    ],
  ),
];

const adminNotificationRoutes = [
  route(
    "notification-settings/email/configuration",
    "./features/admin/email-config-settings/page.tsx",
  ),
  route(
    "notification-settings/email/templates",
    "./features/admin/email-templates/page.tsx",
  ),
  route(
    "notification-settings/email/templates/new",
    "./features/admin/email-templates/email-template-create.tsx",
  ),
  route(
    "notification-settings/email/templates/:templateId",
    "./features/admin/email-templates/email-template-edit.tsx",
  ),
  route(
    "notification-settings/whatsapp/configuration",
    "./features/admin/whatsapp-config-settings/page.tsx",
  ),
  route(
    "notification-settings/whatsapp/templates",
    "./features/admin/whatsapp-templates/page.tsx",
  ),
  route(
    "notification-settings/whatsapp/templates/new",
    "./features/admin/whatsapp-templates/whatsapp-message-create.tsx",
  ),
  route(
    "notification-settings/whatsapp/templates/:templateId",
    "./features/admin/whatsapp-templates/whatsapp-message-edit.tsx",
  ),
  route(
    "notification-settings/sms/configuration",
    "./features/admin/sms-config-setting/page.tsx",
  ),
  route(
    "notification-settings/sms/templates",
    "./features/admin/sms-templates/page.tsx",
  ),
  route(
    "notification-settings/sms/templates/new",
    "./features/admin/sms-templates/sms-template-create.tsx",
  ),
  route(
    "notification-settings/sms/templates/:templateId",
    "./features/admin/sms-templates/sms-template-edit.tsx",
  ),
  route(
    "notifications-settings/usecase-list",
    "./features/admin/notifications_list/page.tsx",
  ),
];

const adminFacilityRoutes = [
  route("facility-settings", "./features/admin/facilitymgmt/settings/page.tsx"),
  route("new-facility", "./features/admin/facility-settings/page.tsx"),
  route(
    "all-facilities",
    "./features/admin/facility-settings/facilities-list/page.tsx",
  ),
  route(
    "facility-unavailability",
    "./features/admin/facility-unavailability/page.tsx",
  ),
  route(
    "facility-update/:facilityId",
    "./features/admin/facility-settings/facility-update/page.tsx",
  ),
  route(
    "facility-view/:facilityId",
    "./features/admin/facility-settings/facility-view/page.tsx",
  ),
];
const adminBranchRoutes = [
  route("create-branch/:facilityId", "./features/admin/branch-settings/create/page.tsx"),
  route("branch-list/:facilityId", "./features/admin/branch-settings/branch-list/page.tsx"),
  route("branch-update/:facilityId/:branchId", "./features/admin/branch-settings/update/page.tsx"),
  route("branch-view/:facilityId/:branchId", "./features/admin/branch-settings/view/page.tsx"),
]
const adminMasterDataRoutes = [
  route(
    "master-data/medical-history",
    "./features/admin/mastermgmt/medical-history/page.tsx",
  ),
];

// Combined admin routes
const adminRoutes = [
  route("admin", "./features/admin/root/view.tsx", [
    layout("./features/admin/layout/view.tsx", { id: "admin-layout" }, [
      ...adminHomeRoutes,
      ...adminDashboardRoutes,
      ...adminStaffManagementRoutes,
      ...adminAppointmentRoutes,
      ...adminPatientRoutes,
      ...adminNotificationRoutes,
      ...adminFacilityRoutes,
      ...adminMasterDataRoutes,
      ...adminAppConfig,
      ...adminBranchRoutes,
    ]),
  ]),
];

// Webapp routes (auth + patient + admin)
const webappRoutes = [...authRoutes, ...patientRoutes, ...adminRoutes];

//#region Main Routes
export default [
  // App Shell
  layout("./features/app-shell/shell.tsx", [
    // Site Shell(Brading/Main Website)
    layout("./features/site-shell/shell.tsx", [
      ...siteRoutes,
      route("*", "./features/site/not-found/page.tsx"),
    ]),

    // Webapp Shell(Auth + Patient + Admin)
    layout("./features/webapp-shell/shell.tsx", webappRoutes),

    // Independent Web App Routes
    route("meeting/:meetingLink", "./features/meeting/page.tsx"),
    route(
      "pay/appointments/:appointmentId",
      "./features/common/apptmgmt/pg/page.tsx",
    ),
  ]),
] satisfies RouteConfig;
//#endregion
