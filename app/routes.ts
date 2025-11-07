/*
For adding more routes, please refer to the official documentation:
https://reactrouter.com/start/framework/routing
*/

import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

// Site routes
const siteRoutes = [
    index("./features/site/home/page.tsx"),
    route("doctors", "./features/site/doctors/page.tsx"),
    route("doctors-list-2", "./features/site/doctorslist/page.tsx"),
    route("design", "./features/design/shell/shell.tsx", [
        route("button", "./features/design/button/page.tsx"),
        route("input", "./features/design/input/page.tsx"),
        route("button-group", "./features/design/button-group/page.tsx"),
        route("input-group", "./features/design/input-group/page.tsx"),
        route("select-list", "./features/design/select-list/page.tsx"),
        route("radio-checkbox", "./features/design/radio-checkbox/page.tsx"),
        route("mobx-example", "./features/design/mobx-example/page.tsx")
    ]),
    route("rkj-learning", "./features/rkj-learning/page.tsx")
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
            // route("availability", "./features/admin/user-details/consultation-time/page.tsx"),
        ]),
    ]),
];

const adminPatientRoutes = [
  route("upsertpatient", "./features/admin/upsert-patient/page.tsx"),
  route("patients", "./features/admin/patient-list/page.tsx"),
  route("new-patient", "./features/admin/new-patient/page.tsx"),

  //-- for lock screen
    route("lock", "./features//lock/page.tsx"), 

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
    // route(
    //   "addanc",
    //   "./features/admin/patient-detail/profile/addanc/page.tsx"
    // ),
    // route("new", "./features/admin/patient-detail/profile/new/page.tsx"),
  ]),
];



const adminAppointmentRoutes = [
    route("upsertappointment", "./features/admin/upsert-appointment/page.tsx"),
    route("myappointments", "./features/admin/my-appointments/page.tsx"),
    route("appointments", "./features/admin/appointments-list/page.tsx"),
    route("appointments/:appointmentId", "./features/admin/appointment-detail/page.tsx"),
    route("new-appointment", "./features/admin/appointment-details/create/layout.tsx")
    
];

const adminNotificationRoutes = [
    route("notification-settings/email/configuration", "./features/admin/email-config-settings/page.tsx"),
    route("notification-settings/email/templates", "./features/admin/email-templates/page.tsx"),
    route("notification-settings/email/templates/new", "./features/admin/email-templates/EmailTemplateCreate.tsx"),
    route("notification-settings/email/templates/:templateId", "./features/admin/email-templates/EmailTemplateEdit.tsx"),
];


const adminFacilityRoutes = [
    route("facilities", "./features/admin/facilities/page.tsx"),
    route("facility-unavailability", "./features/admin/facility-unavailability/page.tsx"),
    route("doctor-availability", "./features/admin/doctor-availability/page.tsx"),
    route("slots", "./features/admin/slots/page.tsx"),
    route("availability-calendar", "./features/admin/availability-calendar/page.tsx"),
    route("my-availability", "./features/admin/my-availability/page.tsx")
];

const adminSettingsRoutes = [
    route("settings", "./features/admin/settings/shell.tsx", [
        index("./features/admin/settings/redirect.tsx"),
        route("general", "./features/admin/general-settings/page.tsx"),
        route("notification-templates", "./features/admin/notification-templates/page.tsx")
    ])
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
        ...adminSettingsRoutes,
    ])
];

// Webapp routes (auth + patient + admin)
const webappRoutes = [
    ...authRoutes,
    ...patientRoutes,
    ...adminRoutes
];

// Main routes configuration
export default [
    layout("./features/app-shell/shell.tsx", [
        layout("./features/site-shell/shell.tsx", siteRoutes),
        layout("./features/webapp-shell/shell.tsx", webappRoutes)
    ]),


    route("*", "./features/site/not-found/page.tsx")
] satisfies RouteConfig;


