import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminSubAppBarActions } from "@/features/shared/components/admin-containers/admin-subappbar";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { canCreatePatient } from "@/features/shared/permissions";
import { adminPatientsListRoute } from "@/features/shared/routes/admin-routes";
import { RecordButton } from "@/features/transcribe";
import { commonNamespace, patientManagementNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { UserPlus, Users } from "lucide-react";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { PatientUpsertStore } from "../upsert/store";
import PatientUpsertView from "../upsert/view";


export default function PatientNewPage() {
    const { t } = useTranslation([patientManagementNamespace, commonNamespace]);
    const navigate = useNavigate();
    const sessionStore = useSessionStore();
    if (!canCreatePatient(sessionStore.adminUser.sessionRole)) {
        return (<AdminPageForbidden />);
    }
    const storeRef = useRef<PatientUpsertStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new PatientUpsertStore({
            onSave: () => { navigate(adminPatientsListRoute); },
            sessionStore,
            t: t,
        });
    }
    const store = storeRef.current;
    return (
        <AdminFixedMain>
            <AdminPageHeaderBar>
                <AdminTitleGroup>
                    <AdminPageCrumb
                        title={t('all_patients_page_title', { ns: patientManagementNamespace })}
                        variant="inactive"
                        to={adminPatientsListRoute}
                        icon={Users}
                    />
                    <AdminPageCrumbSeparator />
                    <AdminPageCrumb
                        title={t('new_patient_page_title', { ns: patientManagementNamespace })}
                        variant="active"
                        icon={UserPlus}
                    />
                </AdminTitleGroup>
                 <AdminSubAppBarActions>
                     <RecordButton
                    prompt={() => store.getTranscriptionPrompt()}
                    onResult={(result) => store.handleTranscriptionResult(result)}
                />
               
                <Button onClick={() => store.savePatient()}>{t('action_save', { ns: commonNamespace })}</Button>
                </AdminSubAppBarActions>
            </AdminPageHeaderBar>
            <AdminScrollableContainer className="p-6">
                <PatientUpsertView store={store} />
            </AdminScrollableContainer>
        </AdminFixedMain>
    );
}