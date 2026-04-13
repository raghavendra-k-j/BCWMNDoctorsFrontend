import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { PageCrumb } from "@/features/common/app-layout";
import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { RecordingPageNavigationGuard, useRecordingNavigationController } from "@/features/shared/components/recording-navigation";
import { canUpsertAncPncMedicalHistory, canViewAncPncMedicalHistory } from "@/features/shared/permissions";
import { baseNamespace, medHistoryNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { Observer } from "mobx-react-lite";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import { MedicalHistoryDataContext, MedicalHistoryDataStore } from "../../medical-history/store";
import { MedicalHistoryView } from "../../medical-history/view";
import { PregnancyMedicalHistoryContext, PregnancyMedicalHistoryStore, usePregnancyMedicalHistoryStore } from "./store";
import { useOptPatientDetailsStore } from "@/features/common/profile-view/context";

export default function PregnancyMedicalHistory() {
    const params = useParams<{ patientId: string }>();
    const sessionStore = useSessionStore();
    if (!params.patientId) {
        throw new Error("Invalid patient ID");
    }

    // Check Permissions
    const hasViewPermission = canViewAncPncMedicalHistory(sessionStore.adminUser.sessionRole);
    const hasEditPermission = canUpsertAncPncMedicalHistory(sessionStore.adminUser.sessionRole);
    if (!hasViewPermission) {
        return (<AdminMain scrollable centered>
            <PageForbidden />
        </AdminMain>);
    }

    // Initialize Stores
    const patientId = params.patientId;
    const medicalHistoryDataStore = useMemo(() => new MedicalHistoryDataStore({
        visitCategory: VisitInternalCategory.OBSTETRICS,
        readOnly: !hasEditPermission
    }), []);

    const store = useMemo(() => new PregnancyMedicalHistoryStore({
        patientId: patientId,
        medicalHistoryDataStore: medicalHistoryDataStore,
        sessionStore: sessionStore,
    }), [patientId, medicalHistoryDataStore, sessionStore]);

    return (
        <PregnancyMedicalHistoryContext.Provider value={store}>
            <MedicalHistoryDataContext.Provider value={store.medicalHistoryDataStore}>
                <PageInner />
            </MedicalHistoryDataContext.Provider>
        </PregnancyMedicalHistoryContext.Provider>
    );
}

function PageInner() {
    const store = usePregnancyMedicalHistoryStore();
    const recordingController = useRecordingNavigationController();
    const { t } = useTranslation([medHistoryNamespace, baseNamespace]);
    const patientDetailsStore = useOptPatientDetailsStore();

    const handleSave = async () => {
        const success = await store.saveAll();
        if (success) {
            await patientDetailsStore?.refreshDrugAllergiesSummary();
        }
    };

    return (
        <AdminContainer scrollable={false}>
            <RecordingPageNavigationGuard
                recordingController={recordingController}
                hasUnsavedChanges={() => store.medicalHistoryDataStore.hasUnsavedChanges}
            />

            {/* Header */}
            <AdminPageHeaderBar>
                <AdminTitleGroup>
                    <PageCrumb title={t("page.title", { ns: medHistoryNamespace })} />
                </AdminTitleGroup>
                <AdminActionsGroup className="flex-1 justify-end gap-2 min-w-0 items-center">

                    {/* Save Button: Shown When the user has edit permission */}
                    {!store.medicalHistoryDataStore.readOnly && <Observer>
                        {() => (<Button
                            onClick={handleSave}
                            disabled={store.saveState.isLoading}
                            loading={store.saveState.isLoading}
                        >
                            {store.saveState.isLoading
                                ? t("actions.saving", { ns: baseNamespace })
                                : t("actions.save", { ns: baseNamespace })}
                        </Button>)}
                    </Observer>}

                </AdminActionsGroup>
            </AdminPageHeaderBar>

            {/* Content */}
            <MedicalHistoryView
                dataStore={store.medicalHistoryDataStore}
                recordingController={recordingController}
            />
        </AdminContainer>
    );
}

