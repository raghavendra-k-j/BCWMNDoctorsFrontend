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
        route("actions", "./features/admin/patientmgmt/actions/page.tsx", { id: "patient-actions" }),
        route("profile", "./features/admin/patientmgmt/profile/page.tsx", { id: "patient-profile" }),
        route("obstetric-history", "./features/admin/patientmgmt/obstetrichistory/page.tsx", { id: "patient-obstetric-history" }),
        route("medical-history", "./features/admin/patientmgmt/medicalhistory/page.tsx", { 
    id: "patient-medical-history" 
}),
        route("current-pregnancy", "./features/admin/patientmgmt/currentpregnancy/page.tsx", { id: "patient-current-pregnancy" }),
        route("gynecology-records", "./features/admin/patientmgmt/gynac/page.tsx", { id: "patient-gynecology-records" }),
        route("gynecology-records/add", "./features/admin/patientmgmt/gynac/addeditgynac/add-gynac.tsx", { id: "patient-gynecology-records-add" }),
        route("gynecology-records/edit/:visitId", "./features/admin/patientmgmt/gynac/addeditgynac/edit-gynac.tsx", { id: "patient-gynecology-records-edit" }),
        route("gynec-overview", "./features/admin/patientmgmt/gynac/overview/page.tsx", { id: "patient-gynec-overview" }),
        
        
        // Medical History Module
        route("medical-history", "./features/admin/patientmgmt/med-history/layout.tsx", { id: "patient-med-history-layout" }, [
            index("./features/admin/patientmgmt/med-history/redirect.tsx", { id: "patient-med-history-index" }),
            route("overview", "./features/admin/patientmgmt/med-history/overview/view.tsx", { id: "patient-med-history-overview" }),
            route("past-history", "./features/admin/patientmgmt/med-history/past-history_old/view.tsx", { id: "patient-med-past-history" }),
            route("past-history-voice", "./features/admin/patientmgmt/med-history/past-history-voice-added/view.tsx", { id: "patient-med-history-past" }),
            route("surgical-history", "./features/admin/patientmgmt/med-history/surgical-history/view.tsx", { id: "patient-med-history-surgical" }),
            route("family-history", "./features/admin/patientmgmt/med-history/family-history/view.tsx", { id: "patient-med-history-family" }),
            route("personal-history", "./features/admin/patientmgmt/med-history/personal-history/view.tsx", { id: "patient-med-history-personal" }),
            route("current-medications", "./features/admin/patientmgmt/med-history/current-medications/view.tsx", { id: "patient-med-history-medications" }),
            route("drug-allergies", "./features/admin/patientmgmt/med-history/drug-allergies/view.tsx", { id: "patient-med-history-allergies" }),
        ]),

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
];