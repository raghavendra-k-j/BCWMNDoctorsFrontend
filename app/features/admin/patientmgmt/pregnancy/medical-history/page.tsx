import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { Button } from "@/ui/components/button";
import { Observer } from "mobx-react-lite";
import { useMemo } from "react";
import { useParams } from "react-router";
import { MedicalHistoryDataContext, MedicalHistoryDataStore } from "../../medical-history/data-provider";
import { MedicalHistoryView } from "../../medical-history/view";
import { PregnancyMedicalHistoryContext, PregnancyMedicalHistoryStore, usePregnancyMedicalHistoryStore } from "./store";
import { useSessionStore } from "@/features/session/context";

export default function PregnancyMedicalHistory() {
    const params = useParams<{ patientId: string }>();
    const sessionStore = useSessionStore();
    if (!params.patientId) {
        throw new Error("Invalid patient ID");
    }
    const patientId = params.patientId;
    const medicalHistoryDataStore = useMemo(() => new MedicalHistoryDataStore(), []);

    const store = useMemo(() => new PregnancyMedicalHistoryStore({
        patientId,
        medicalHistoryDataStore,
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
    return (<AdminContainer scrollable={false}>

        {/* Header */}
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb title="Medical History" />
            </AdminTitleGroup>
            <AdminActionsGroup className="flex-1 justify-end gap-2 min-w-0 items-center">
                <Observer>
                    {() => (<Button
                        onClick={() => store.saveAll()}
                        disabled={store.saveState.isLoading}
                        loading={store.saveState.isLoading}
                    >Save</Button>)}
                </Observer>
            </AdminActionsGroup>
        </AdminPageHeaderBar>

        {/* Content */}
        <MedicalHistoryView
            dataStore={store.medicalHistoryDataStore}
        />
    </AdminContainer>);
}