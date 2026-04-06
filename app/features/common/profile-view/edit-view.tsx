import { me } from "@/domain/auth/services/auth-service";
import { useSessionStore } from "@/features/session/context";
import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminSubAppBar, AdminSubAppBarTitle } from "@/features/shared/components/admin-containers/admin-subappbar";
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { RecordButton } from "@/features/transcribe";
import { commonNamespace, patientManagementNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button/button";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { PatientUpsertStore } from "../../admin/patientmgmt/upsert/store";
import PatientUpsertView from "../../admin/patientmgmt/upsert/view";
import { usePatientDetailsStore } from "./context";

export function PatientProfileEditView() {
    const { t } = useTranslation([patientManagementNamespace, commonNamespace]);
    const patientId = usePatientDetailsStore().patientId;
    const sessionStore = useSessionStore();
    const patientDetailsStore = usePatientDetailsStore();

    if (!patientDetailsStore.canEdit) {
        return (<PageForbidden />);
    }

    const storeRef = useRef<PatientUpsertStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new PatientUpsertStore({
            patientId,
            onSave: async (result) => {
                const details = "patientDetails" in result ? result.patientDetails : result;
                patientDetailsStore.updatePatientDetails(details);
                patientDetailsStore.enterViewMode();
                const res = await me({});
                if (res.isData()) {
                    sessionStore.updateSession({ currentUser: res.getData() });
                }
            },
            sessionStore,
            t: t,
        });
    }
    const store = storeRef.current;
    return (
        <AdminContainer scrollable={false}>
            <AdminSubAppBar>
                <AdminSubAppBarTitle>{t('edit_patient_page_title', { ns: patientManagementNamespace })}</AdminSubAppBarTitle>

                {/* Desktop Actions */}
                <div className="hidden sm:flex flex-row items-center gap-2">
                    <RecordButton
                        prompt={() => store.getTranscriptionPrompt()}
                        onResult={(result) => store.handleTranscriptionResult(result)}
                    />
                    <Button size={"sm"} variant="outline" onClick={() => patientDetailsStore.enterViewMode()}>{t('action_cancel', { ns: commonNamespace })}</Button>
                    <Observer>
                        {() => (
                            <Button size={"sm"} loading={store.saveState.isLoading} onClick={() => store.savePatient()}>{t('action_save_changes', { ns: commonNamespace })}</Button>
                        )}
                    </Observer>
                </div>

                {/* Mobile Record Button */}
                <div className="sm:hidden flex flex-row items-center">
                    <RecordButton
                        prompt={() => store.getTranscriptionPrompt()}
                        onResult={(result) => store.handleTranscriptionResult(result)}
                    />
                </div>
            </AdminSubAppBar>
            <AdminContainer scrollable={true} className="p-6 pb-24">
                <PatientUpsertView store={store} />
            </AdminContainer>

            {/* Mobile Fixed Footer */}
            <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-surface border-t border-default p-4 flex gap-2 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                <Button variant="outline" onClick={() => patientDetailsStore.enterViewMode()} className="flex-1">
                    {t('action_cancel', { ns: commonNamespace })}
                </Button>
                <Observer>
                    {() => (
                        <Button loading={store.saveState.isLoading} onClick={() => store.savePatient()} className="flex-1">
                            {t('action_save_changes', { ns: commonNamespace })}
                        </Button>
                    )}
                </Observer>
            </div>
        </AdminContainer>
    );
}
