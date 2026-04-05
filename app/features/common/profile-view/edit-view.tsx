import { me } from "@/domain/auth/services/auth-service";
import { useSessionStore } from "@/features/session/context";
import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminSubAppBar, AdminSubAppBarActions, AdminSubAppBarTitle } from "@/features/shared/components/admin-containers/admin-subappbar";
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
                <AdminSubAppBarActions>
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
                </AdminSubAppBarActions>
            </AdminSubAppBar>
            <AdminContainer scrollable={true} className="p-6">
                <PatientUpsertView store={store} />
            </AdminContainer>
        </AdminContainer>
    );
}
