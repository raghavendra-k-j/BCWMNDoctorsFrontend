import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";

import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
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
        return (<PageForbidden />);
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

                {/* Desktop Actions */}
                <div className="hidden sm:flex flex-row items-center gap-2">
                    <RecordButton
                        prompt={() => store.getTranscriptionPrompt()}
                        onResult={(result) => store.handleTranscriptionResult(result)}
                    />
                    <Button onClick={() => store.savePatient()}>{t('action_save', { ns: commonNamespace })}</Button>
                </div>

                {/* Mobile Record Button */}
                <div className="sm:hidden flex flex-row items-center">
                    <RecordButton
                        prompt={() => store.getTranscriptionPrompt()}
                        onResult={(result) => store.handleTranscriptionResult(result)}
                    />
                </div>
            </AdminPageHeaderBar>
            <AdminScrollableContainer className="p-6 pb-24">
                <PatientUpsertView store={store} />
            </AdminScrollableContainer>

            {/* Mobile Fixed Footer */}
            <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-default p-4 flex gap-2 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                <Button onClick={() => store.savePatient()} className="flex-1">{t('action_save', { ns: commonNamespace })}</Button>
            </div>
        </AdminFixedMain>
    );
}