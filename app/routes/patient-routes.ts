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
        route("appointment-details", "./features/admin/patientmgmt/appointmentdetails/page.tsx", { 
  id: "patient-appointment-details" 
}),
        route("current-pregnancy", "./features/admin/patientmgmt/currentpregnancy/page.tsx", { id: "patient-current-pregnancy" }),
route("last-visit", "./features/admin/patientmgmt/lastvisit/page.tsx", { 
  id: "patient-last-visit" 
}),
route("consultation-form", "./features/admin/patientmgmt/consultationform/page.tsx", { 
  id: "patient-consultation-form" 
}),
    ]),
];