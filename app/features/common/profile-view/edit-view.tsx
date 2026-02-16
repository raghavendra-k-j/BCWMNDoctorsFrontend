import { useSessionStore } from "@/features/session/context";
import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminSubAppBar, AdminSubAppBarActions, AdminSubAppBarTitle } from "@/features/shared/components/admin-containers/admin-subappbar";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { commonNamespace, patientManagementNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button/button";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { usePatientDetailsStore } from "./context";
import { PatientUpsertStore } from "../../admin/patientmgmt/upsert/store";
import PatientUpsertView from "../../admin/patientmgmt/upsert/view";
import { RecordButton } from "@/features/transcribe";

export function PatientProfileEditView() {
    const { t } = useTranslation([patientManagementNamespace, commonNamespace]);
    const patientId = usePatientDetailsStore().patientId;
    const sessionStore = useSessionStore();
    const patientDetailsStore = usePatientDetailsStore();

    if (!patientDetailsStore.canEdit) {
        return (<AdminPageForbidden />);
    }

    const storeRef = useRef<PatientUpsertStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new PatientUpsertStore({
            patientId,
            onSave: (result) => {
                const details = "patientDetails" in result ? result.patientDetails : result;
                patientDetailsStore.updatePatientDetails(details);
                patientDetailsStore.enterViewMode();
            },
            sessionStore,
            t: t,
        });
    }
    const store = storeRef.current;
    return (
        <AdminFixedContainer>
            <AdminSubAppBar>
                <AdminSubAppBarTitle>{t('edit_patient_page_title', { ns: patientManagementNamespace })}</AdminSubAppBarTitle>
                <AdminSubAppBarActions>
                    <RecordButton
                        prompt={() => store.getPrompt()}
                        onResult={(result) => store.handleVoiceResult(result)}
                    />
                    <Button size={"sm"} variant="outline" onClick={() => patientDetailsStore.enterViewMode()}>{t('action_cancel', { ns: commonNamespace })}</Button>
                    <Observer>
                        {() => (
                            <Button size={"sm"} loading={store.saveState.isLoading} onClick={() => store.savePatient()}>{t('action_save_changes', { ns: commonNamespace })}</Button>
                        )}
                    </Observer>
                </AdminSubAppBarActions>
            </AdminSubAppBar>
            <AdminScrollableContainer className="p-6">
                <PatientUpsertView store={store} />
            </AdminScrollableContainer>
        </AdminFixedContainer>
    );
}
