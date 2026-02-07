import { index, route } from "@react-router/dev/routes";

// Staff appointment creation route (with patient selector)
export const adminAppointmentRoutes = [
    route("new-appointment", "./features/admin/apptmgmt/create/staff-create/page.tsx", {
        id: "new-appointment",
    }),
    route("calendar", "./features/admin/apptmgmt/calendar/page.tsx", {
        id: "appointments-calendar",
    }),
    route("appointments", "./features/admin/apptmgmt/appt-list/page.tsx", {
        id: "appointments-list",
    }),
    route("appointments/:apptId", "./features/admin/apptmgmt/details/page.tsx", {
        id: "appointment-details",
    }),
];

// Patient appointment creation route (patient is pre-selected, no selector)
export const patientAppointmentCreateRoute = "create-new-appointment";
