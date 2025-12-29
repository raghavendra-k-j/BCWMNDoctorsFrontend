import { index, route } from "@react-router/dev/routes";

export const adminPatientRoutes = [
  route("patients", "./features/admin/patientmgmt/layout.tsx", {
    id: "patientmgmt-layout",
  }, [
    index("./features/admin/patientmgmt/list/page.tsx", {
      id: "patients-list"
    }),
  ]),
  route("new-patient", "./features/admin/patientmgmt/create/page.tsx", {
    id: "new-patient"
  }),

  route("patients/:patientId", "./features/admin/patientmgmt/details/layout.tsx", { id: "patient-details-layout" }, [
    index("./features/admin/patientmgmt/details/redirect.tsx", { id: "patient-details-index" }),
    route("overview", "./features/admin/patientmgmt/overview/page.tsx", { id: "patient-overview" }),
    route("profile", "./features/admin/patientmgmt/profile/page.tsx", { id: "patient-profile" }),
    route("obstetric-history", "./features/admin/patientmgmt/obstetrichistory/page.tsx", { id: "patient-obstetric-history" }),
    route("medical-history", "./features/admin/patientmgmt/medical-history/page.tsx", { id: "patient-medical-history" }),
    route("current-pregnancy", "./features/admin/patientmgmt/currentpregnancy/page.tsx", { id: "patient-current-pregnancy" }),
    route("medical-history-2", "./features/past-history/page.tsx", { id: "patient-medical-history-2" }),
    route("medical-history-3", "./features/medical-history/layout.tsx", { id: "patient-medical-history-3" }, [
      index("./features/medical-history/redirect.tsx", { id: "patient-medical-history-3-index" }),
      route("past-history", "./features/medical-history/past-history/page.tsx", { id: "patient-past-history" }),
      route("personal-history", "./features/medical-history/personal-history/page.tsx", { id: "patient-personal-history" }),
    ]),
    route("consultation-form", "./features/admin/patientmgmt/consultationform/page.tsx", {
      id: "admin-patient-consultation-form"
    }),
    route("consultation-form/add", "./features/admin/patientmgmt/consultationform/page.tsx", {
      id: "admin-patient-consultation-form-add"
    }),
    route("consultation-form/edit/:consultationId", "./features/admin/patientmgmt/consultationform/page.tsx", {
      id: "admin-patient-consultation-form-edit"
    }),
  ]),
];