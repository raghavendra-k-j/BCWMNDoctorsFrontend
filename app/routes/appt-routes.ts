import { index, route } from "@react-router/dev/routes";

export const adminAppointmentRoutes = [
    route("new-appointment", "./features/admin/apptmgmt/create/page.tsx", {
        id: "new-appointment",
    }),
    route("calendar", "./features/admin/apptmgmt/calendar/page.tsx", {
        id: "appointments-calendar",
    }),
    route("appointments", "./features/admin/apptmgmt/appt-list/page.tsx", {
        id: "appointments-list",
    }),
    route("appointments/:apptId", "./features/admin/apptmgmt/details/view.tsx", {
        id: "appointment-details",
    }),
];
