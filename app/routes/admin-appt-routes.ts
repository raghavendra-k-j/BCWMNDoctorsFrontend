import { route } from "@react-router/dev/routes";

export const adminAppointmentRoutes = [
  // New appointment
  route("new-appointment", "./features/common/apptmgmt/create/pages/staff-create-page.tsx", {
    id: "admin-appt-new",
  }),

  // Report Upload
  route("patient-report-upload/:id", "./features/admin/report-upload/page.tsx", {
    id: "admin-appt-report-upload",
  }),

  // Appointments calendar
  route("calendar", "./features/admin/apptmgmt/calendar/page.tsx", {
    id: "admin-appt-calendar",
  }),

  // Appointments list
  route("appointments", "./features/admin/apptmgmt/appt-list/page.tsx", {
    id: "admin-appt-list",
  }),

  // Appointment details
  route("appointments/:apptId", "./features/admin/apptmgmt/details/page.tsx", {
    id: "admin-appt-details",
  }),
];
