import { index, route } from "@react-router/dev/routes";

export const patientRoutes = [
  route("patient", "./features/patient/root/view.tsx", [
    // Patient Layout
    route("", "./features/patient/layout/view.tsx", { id: "patient-layout" }, [
      // Home Routes
      index("./features/patient/home/redirect.tsx", {
        id: "patient-home-index",
      }),

      // Appointment Routes
      route(
        "appointments",
        "./features/patient/appointments/list/page.tsx",
        { id: "patient-appt-list" },
      ),
      route(
        "appointments/:apptId",
        "./features/common/apptmgmt/details/pages/patient-details-page.tsx",
        { id: "patient-appt-details" },
      ),

      // Profile Routes
      route("profile", "./features/patient/profile/page.tsx", {
        id: "patient-profile",
      }),

      // Records Routes
      route("visits", "./features/patient/visits/page.tsx", {
        id: "patient-visits",
      }),
      route("lab-records", "./features/patient/lab-records/page.tsx", {
        id: "patient-lab-records",
      }),
      route(
        "upload-report/:id",
        "./features/patient/uploadreports/page.tsx",
        { id: "patient-upload-report" },
      ),
      route(
        "new-appointment",
        "./features/common/apptmgmt/create/pages/patient-create-page.tsx",
        { id: "patient-new-appointment" },
      ),
      route(
        "visit-history",
        "./features/patient/visitHistory/page.tsx",
        { id: "visit-history-list" },
      ),
      route(
        "visit-history/:visitId",
        "./features/patient/visitHistory/page.tsx",
        { id: "visit-history-detail" },
      ),
      route(
        "gynaecology-records",
        "./features/patient/gynaecology-records/page.tsx",
        { id: "patient-gynaecology-records" },
      ),
      route(
        "patient-obstetric-history",
        "./features/patient/obs-history/page.tsx",
        { id: "patient-obstetric-history" },
      ),
      route(
        "current-pregnancy",
        "./features/patient/currentpregnancy/page.tsx",
        { id: "patient-current-pregnancy" },
      ),

      // Misc Routes
      route("faqs", "./features/patient/faq/faq.tsx", {
        id: "patient-faqs",
      }),
    ]),
  ]),
];
