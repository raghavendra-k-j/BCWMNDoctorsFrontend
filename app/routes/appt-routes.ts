import { index, route } from "@react-router/dev/routes";

export const adminAppointmentRoutes = [
    // New Appointment
    route("new-appointment", "./features/admin/apptmgmt/create/page.tsx", {
        id: "new-appointment",
    }),
  // Calendar View Route - ADD THIS
    route("calendar", "./features/admin/apptmgmt/calendar/page.tsx", {
        id: "appointments-calendar",
    }),

    // Appointment Routes
    route(
        "appointments",
        "./features/admin/apptmgmt/layout.tsx",
        { id: "appointments-layout" },
        [
            // List of All Appointments
            index("./features/admin/apptmgmt/all-appts/page.tsx", {
                id: "appointments-list",
            }),

            // Appointment Details By Id
            route(
                ":apptId",
                "./features/admin/apptmgmt/details/layout.tsx",
                { id: "appointment-details-layout" },
                [
                    // Index redirect inside /appointments/:apptId
                    index("./features/admin/apptmgmt/details/redirect.tsx", {
                        id: "appointment-details-redirect",
                    }),

                    // Overview page
                    route("overview", "./features/admin/apptmgmt/overview/view.tsx", {
                        id: "appointment-overview",
                    }),
                ]
            ),
        ]
    ),
];
