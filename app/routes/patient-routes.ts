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
    ]),
];