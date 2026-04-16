// import { useSessionStore } from "@/features/session/context";
// import { PageSubAppBar, PageSubAppBarActions, PageSubAppBarTitle } from "@/features/common/app-layout";
// import { PageForbiddenView } from "@/features/common/shared/components/page-forbidden";
// import { canEditPatient } from "@/features/shared/permission/patientmgmt";
// import { commonNamespace, patientManagementNamespace } from "@/i18n/namespaces";
// import { Button } from "@/ui/components/button";
// import { useRef } from "react";
// import { useTranslation } from "react-i18next";
// import { usePatientIdFromPath } from "../details/utils";
// import { PatientUpsertStore } from "../upsert/store";
// import PatientUpsertView from "../upsert/view";
// import { usePatientDetailsStore } from "../details/context";

// export default function PatientEditPage() {
//     const { t } = useTranslation([patientManagementNamespace, commonNamespace]);
//     const patientId = usePatientIdFromPath();
//     const sessionStore = useSessionStore();
//     const patientDetailsStore = usePatientDetailsStore();
//     if (!canEditPatient(sessionStore.adminUser)) {
//         return (<PageForbidden />);
//     }

//     const storeRef = useRef<PatientUpsertStore | null>(null);

//     if (!storeRef.current) {
//         storeRef.current = new PatientUpsertStore({
//             patientId,
//             onSave: (patientDetails) => {
//                 patientDetailsStore.updatePatientDetails(patientDetails);
//             },
//             sessionStore,
//             t: t,
//         });
//     }

//     const store = storeRef.current;

//     return (
//         <>
//             <PageSubAppBar>
//                 <PageSubAppBarTitle>{t('edit_patient_page_title', { ns: patientManagementNamespace })}</PageSubAppBarTitle>
//                 <PageSubAppBarActions>
//                     <Button size={"sm"} onClick={() => store.savePatient()}>{t('action_save_changes', { ns: commonNamespace })}</Button>
//                 </PageSubAppBarActions>
//             </PageSubAppBar>
//             <PatientUpsertView store={store} />
//         </>
//     );
// }
