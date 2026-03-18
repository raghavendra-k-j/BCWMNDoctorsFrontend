import { index, route } from "@react-router/dev/routes";

export const NEW_APPOINTMENT_PATH = "/patient/new-appointment";

export const adminPatientRoutes = [
  route("patients", "./features/admin/patientmgmt/layout.tsx", {
    id: "admin-patient-layout",
  }, [
    // Patients list
    index("./features/admin/patientmgmt/list/page.tsx", {
      id: "admin-patient-list"
    }),

    // New patient
    route("new-patient", "./features/admin/patientmgmt/create/page.tsx", {
      id: "admin-patient-new"
    }),

    // Patient details (nested routes for specific patient)
    route(":patientId", "./features/admin/patientmgmt/details/layout.tsx", {
      id: "admin-patient-details-layout"
    }, [
      index("./features/admin/patientmgmt/details/redirect.tsx", {
        id: "admin-patient-details-index"
      }),

      // Overview & Actions
      route("overview", "./features/admin/patientmgmt/overview/page.tsx", {
        id: "admin-patient-overview"
      }),
      route("actions", "./features/admin/patientmgmt/actions/page.tsx", {
        id: "admin-patient-actions"
      }),

      // Profile
      route("profile", "./features/admin/patientmgmt/profile/page.tsx", {
        id: "admin-patient-profile"
      }),

      // Obstetric & Pregnancy
      route("obstetric-history", "./features/admin/patientmgmt/obstetrichistory/page.tsx", {
        id: "admin-patient-obstetric-history"
      }),
      route("current-pregnancy", "./features/admin/patientmgmt/currentpregnancy/page.tsx", {
        id: "admin-patient-current-pregnancy"
      }),

      // Gynecology Records
      route("gynecology-records", "./features/admin/patientmgmt/gynac/page.tsx", {
        id: "admin-patient-gynecology-records"
      }),
      route("gynecology-records/add", "./features/admin/patientmgmt/gynac/gynaecological-visit-form/components/add-gynac.tsx", {
        id: "admin-patient-gynecology-records-add"
      }),
      route("gynecology-records/edit/:visitId", "./features/admin/patientmgmt/gynac/gynaecological-visit-form/components/edit-gynac.tsx", {
        id: "admin-patient-gynecology-records-edit"
      }),

      // Medical Records & History
      route("medical-records", "./features/admin/patientmgmt/medical-lab-records/page.tsx", {
        id: "admin-patient-medical-records"
      }),
      route("medical-history", "./features/admin/patientmgmt/pregnancy/medical-history/page.tsx", {
        id: "admin-patient-medical-history"
      }),

      // Consultation Form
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
  ]),
];
