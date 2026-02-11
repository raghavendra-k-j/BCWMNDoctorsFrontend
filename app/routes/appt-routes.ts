import { index, route } from "@react-router/dev/routes";

// Staff appointment creation route (with patient selector)
export const adminAppointmentRoutes = [
    route("new-appointment", "./features/common/apptmgmt/create/pages/staff-create-page.tsx", {
        id: "staff-new-appointment",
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
