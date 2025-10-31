import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

// Site routes
const siteRoutes = [
    index("./features/site/home/page.tsx"),
    route("pages/:slug", "./features/site/webpage/page.tsx"),
];

// Auth routes
const authRoutes = [
    route("admin-login", "./features/auth/admin-login/page.tsx"),
    route("patient-login", "./features/auth/patient-login/page.tsx"),
    route("forgot-password", "./features/auth/forgot-password/page.tsx"),
    route("reset-password", "./features/auth/reset-password/page.tsx"),
    route("email-sent", "./features/auth/email-sent/page.tsx"),
    route("change-Password", "./features/auth/changePasswordform/page.tsx")
];

// Patient routes
const patientRoutes = [
    route("patient", "./features/patient-shell/shell.tsx", [
        index("./features/patient/home/redirect.tsx"),
        route("home", "./features/patient/home/page.tsx"),
        route("appointments", "./features/patient/appointments/page.tsx"),
        route("profile", "./features/patient/profile/page.tsx"),
        route("visits", "./features/patient/visits/page.tsx"),
        route("lab-records", "./features/patient/lab-records/page.tsx")
    ])
];
// Admin routes - split into manageable sections
const adminHomeRoutes = [
    index("./features/admin/home/redirect.tsx"),
    route("home", "./features/admin/home/page.tsx"),
    route("doctordashboard", "./features/admin/doctor-dashboard/page.tsx"),
    route("admin-dashboard", "./features/admin/admin-dashboard/admin.tsx")
    // route("patient-list", "./features/admin/home3/PatientListPage.tsx")
];


const adminUserManagementRoutes = [
    route("roles", "./features/admin/roles/page.tsx"),
    route("create-user", "./features/admin/create-user/page.tsx"),
    route("users", "./features/admin/users/shell.tsx", [
        index("./features/admin/users/page.tsx"),
        route("new", "./features/admin/new-user/page.tsx"),
        route(":userId", "./features/admin/user-details/layout.tsx", [
            index("./features/admin/user-details/redirect.tsx"),
            route("profile", "./features/admin/user-details/profile/page.tsx"),
            route("consultation-time", "./features/admin/user-details/consultation-time/page.tsx"),
            route("online-hours", "./features/admin/user-details/availability/page.tsx"),
            route("offline-hours", "./features/admin/user-details/unavailability/page.tsx"),
        ]),
    ]),
];

const adminPatientRoutes = [
  route("upsertpatient", "./features/admin/upsert-patient/page.tsx"),
  route("patients", "./features/admin/patient-list/page.tsx"),
  route("new-patient", "./features/admin/new-patient/page.tsx"),

  route("patients/:patientId", "./features/admin/patient-detail/profile/page.tsx", [
    // index("./features/admin/patient-detail/profile/redirect-patient.tsx"),
    route(
      "overview",
      "./features/admin/patient-detail/profile/overview/overviewstep.tsx"
    ),
    route(
      "profile",
      "./features/admin/patient-detail/profile/profile-step/profilestep.tsx"
    ),
    route(
      "medical-history",
      "./features/admin/patient-detail/profile/medical-history/medicalhistorystep.tsx"
    ),
    route(
      "visit",
      "./features/admin/patient-detail/profile/anc-step/ancstep.tsx"
    ),
    route(
      "addanc",
      "./features/admin/patient-detail/profile/addanc/page.tsx"
    ),
    // route("new", "./features/admin/patient-detail/profile/new/page.tsx"),
  ]),
];


const adminAppointmentRoutes = [
    route("myappointments", "./features/admin/my-appointments/page.tsx"),
    route("new-appointment", "./features/admin/appointment-details/create/page.tsx"),
    route("appointments", "./features/admin/appointments-shell/shell.tsx", [
        index("./features/admin/appointments-list/page.tsx"),
        route(":appointmentId", "./features/admin/appointment-details/layout.tsx", [
            index("./features/admin/appointment-details/redirect.tsx"),
            route("overview", "./features/admin/appointment-details/overview/view.tsx"),
            route("payments", "./features/admin/appointment-details/payments/view.tsx"),
            route("notifications", "./features/admin/appointment-details/notifications/view.tsx"),
        ]),
    ]),
    
];

const adminNotificationRoutes = [
    route("notification-settings/email/configuration", "./features/admin/email-config-settings/page.tsx"),
    route("notification-settings/email/templates", "./features/admin/email-templates/page.tsx"),
    route("notification-settings/email/templates/new", "./features/admin/email-templates/emailtemplatecreate.tsx"),
    route("notification-settings/email/templates/:templateId", "./features/admin/email-templates/emailtemplateedit.tsx"),
    route("notification-settings/whatsapp/configuration", "./features/admin/whatsapp-config-settings/page.tsx"),
    route("notification-settings/whatsapp/templates", "./features/admin/whatsapp-templates/page.tsx"),
    route("notification-settings/whatsapp/templates/new", "./features/admin/whatsapp-templates/whatsappmessagecreate.tsx"),
    route("notification-settings/whatsapp/templates/:templateId", "./features/admin/whatsapp-templates/whatsappmessageedit.tsx"),
    route("notification-settings/sms/configuration", "./features/admin/sms-config-setting/page.tsx"),
    route("notification-settings/sms/templates", "./features/admin/sms-templates/page.tsx"),
    route("notification-settings/sms/templates/new", "./features/admin/sms-templates/smstemplatecreate.tsx"),
    route("notification-settings/sms/templates/:templateId", "./features/admin/sms-templates/smstemplateedit.tsx"),
    route("notifications-settings/usecase-list", "./features/admin/notifications_list/page.tsx")
];


const adminFacilityRoutes = [
    route("facility-settings", "./features/admin/facilities/page.tsx"),
    route("facility-unavailability", "./features/admin/facility-unavailability/page.tsx"),
];


// Combined admin routes
const adminRoutes = [
    route("admin", "./features/admin-shell/shell.tsx", [
        ...adminHomeRoutes,
        ...adminUserManagementRoutes,
        ...adminAppointmentRoutes,
        ...adminPatientRoutes,
        ...adminNotificationRoutes,
        ...adminFacilityRoutes,
    ])
];

// Webapp routes (auth + patient + admin)
const webappRoutes = [
    ...authRoutes,
    ...patientRoutes,
    ...adminRoutes
];

// Final route configuration
export default [
    layout("./features/app-shell/shell.tsx", [
        layout("./features/site-shell/shell.tsx", [
            ...siteRoutes,
            route("*", "./features/site/not-found/page.tsx")
        ]),
        layout("./features/webapp-shell/shell.tsx", webappRoutes),
    ]),
] satisfies RouteConfig;