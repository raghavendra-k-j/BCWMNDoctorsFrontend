import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

// Site routes
const siteRoutes = [
    index("./features/site/home/page.tsx"),
    route("pages/:slug", "./features/site/webpage/page.tsx"),
];

// Auth routes
const authRoutes = [
    route("admin-login", "./features/auth/staff-login/page.tsx"),
    route("patient-login", "./features/auth/patient-login/page.tsx"),
    route("forgot-password", "./features/auth/forgot-password/page.tsx"),
    route("reset-password", "./features/auth/reset-password/page.tsx"),
    route("email-sent", "./features/auth/email-sent/page.tsx"),
    route("change-Password", "./features/auth/change-password/page.tsx")
];

// Patient routes
const patientRoutes = [
    route("patient", "./features/patient-shell/shell.tsx", [
        index("./features/patient/home/redirect.tsx"),
        route("home", "./features/patient/home/page.tsx"),
        route("appointments", "./features/patient/appointments/page.tsx"),
        route("profile", "./features/patient/profile/page.tsx"),
        route("visits", "./features/patient/visits/page.tsx"),
        route("lab-records", "./features/patient/lab-records/page.tsx"),
        //route("upload-report", "./features/patient/uploadreports/page.tsx")
         route("upload-report/:id", "./features/patient/uploadreports/page.tsx"),
    ])
];
// Admin routes - split into manageable sections
const adminHomeRoutes = [
    index("./features/admin/home/redirect.tsx"),
    route("home", "./features/admin/home/page.tsx"),
    // route("doctordashboard", "./features/admin/doctor-dashboard/page.tsx"),
    // route("admin-dashboard", "./features/admin/admin-dashboard/admin.tsx")
    // route("patient-list", "./features/admin/home3/PatientListPage.tsx")
];


// Admin Dashboard Routes
const adminDashboardRoutes = [
    route("dashboard", "./features/admin/dashboard/page.tsx"),
];


const adminStaffManagementRoutes = [
    // route("roles", "./features/admin/rolemgmt/page.tsx", { id: "roles" }),
    route("roles", "./features/admin/rolemgmt/layout.tsx", {
        id: "rolemgmt-layout",
    }, [
        index("./features/admin/rolemgmt/list/page.tsx", {
            id: "roles-list"
        }),
    ]),

    route("staffs", "./features/admin/staffmgmt/layout.tsx", {
        id: "staffs-layout",
    }, [
        index("./features/admin/staffmgmt/list/page.tsx", {
            id: "staffs-list"
        }),
        route("new", "./features/admin/staffmgmt/new/page.tsx", {
            id: "new-staff"
        }),
        route(":staffId", "./features/admin/staffmgmt/details/layout.tsx", { id: "staff-details-layout" }, [
            index("./features/admin/staffmgmt/details/redirect.tsx", { id: "staff-details-index" }),
            route("profile", "./features/admin/staffmgmt/profile/view.tsx", { id: "staff-profile" }),
            route("availability", "./features/admin/staffmgmt/availability/view.tsx", { id: "staff-availability" }),
            route("unavailability", "./features/admin/staffmgmt/unavailability/view.tsx", { id: "staff-unavailability" }),
            route("calendar", "./features/admin/staffmgmt/calendar/view.tsx", { id: "staff-calendar" }),
        ]),
    ]),

    route("doctors", "./features/admin/staffmgmt/layout.tsx", {
        id: "doctors-shell",
    }, [
        index("./features/admin/staffmgmt/list/page.tsx", {
            id: "doctors-list"
        }),
        route("new", "./features/admin/staffmgmt/new/page.tsx", {
            id: "new-doctor"
        }),
    ]),
];




const adminPatientRoutes = [
    route("patients", "./features/admin/patientmgmt/layout.tsx", {
        id: "patientmgmt-layout",
    }, [
        index("./features/admin/patientmgmt/list/page.tsx", {
            id: "patients-list"
        }),
    ]),
    route("new-patient", "./features/admin/patientmgmt/new/page.tsx", {
        id: "new-patient"
    }),

    route("patients", "./features/admin/patient-list/page.tsx"),
    // route("new-patient", "./features/admin/new-patient/page.tsx"),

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
        //     "addanc",
        //     "./features/admin/patient-detail/profile/addanc/page.tsx"
        // ),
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
        ...adminDashboardRoutes,
        ...adminStaffManagementRoutes,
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