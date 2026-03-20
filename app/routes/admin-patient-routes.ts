import { index, route } from "@react-router/dev/routes";

export const NEW_APPOINTMENT_PATH = "/patient/new-appointment";

export const adminPatientRoutes = [
  route("new-patient", "./features/admin/patientmgmt/create/page.tsx", {
    id: "admin-patient-new-standalone",
  }),
  route("patients", "./features/admin/patientmgmt/layout.tsx", {
    id: "admin-patient-layout",
  }, [
    index("./features/admin/patientmgmt/list/page.tsx", {
      id: "admin-patient-list",
    }),

    route("new-patient", "./features/admin/patientmgmt/create/page.tsx", {
      id: "admin-patient-new",
    }),

    route(":patientId", "./features/admin/patientmgmt/details/layout.tsx", {
      id: "admin-patient-details-layout",
    }, [
      index("./features/admin/patientmgmt/details/redirect.tsx", {
        id: "admin-patient-details-index",
      }),

      route("overview", "./features/admin/patientmgmt/overview/page.tsx", {
        id: "admin-patient-overview",
      }),
      route("actions", "./features/admin/patientmgmt/actions/page.tsx", {
        id: "admin-patient-actions",
      }),

      route("profile", "./features/admin/patientmgmt/profile/page.tsx", {
        id: "admin-patient-profile",
      }),

      route("obstetric-history", "./features/admin/patientmgmt/obstetrichistory/page.tsx", {
        id: "admin-patient-obstetric-history",
      }),
      route("current-pregnancy", "./features/admin/patientmgmt/currentpregnancy/page.tsx", {
        id: "admin-patient-current-pregnancy",
      }),

      route("gynecology-records", "./features/admin/patientmgmt/gynac/page.tsx", {
        id: "admin-patient-gynecology-records",
      }),
      route("gynecology-records/add", "./features/admin/patientmgmt/gynac/gynaecological-visit-form/components/add-gynac.tsx", {
        id: "admin-patient-gynecology-records-add",
      }),
      route("gynecology-records/edit/:visitId", "./features/admin/patientmgmt/gynac/gynaecological-visit-form/components/edit-gynac.tsx", {
        id: "admin-patient-gynecology-records-edit",
      }),

      route("medical-records", "./features/admin/patientmgmt/medical-lab-records/page.tsx", {
        id: "admin-patient-medical-records",
      }),
      route("medical-history", "./features/admin/patientmgmt/pregnancy/medical-history/page.tsx", {
        id: "admin-patient-medical-history",
      }),

      route("consultation-form", "./features/admin/patientmgmt/consultationform/page.tsx", {
        id: "admin-patient-consultation-form",
      }),
      route("consultation-form/add", "./features/admin/patientmgmt/consultationform/page.tsx", {
        id: "admin-patient-consultation-form-add",
      }),
      route("consultation-form/edit/:consultationId", "./features/admin/patientmgmt/consultationform/page.tsx", {
        id: "admin-patient-consultation-form-edit",
      }),
    ]),
  ]),
];