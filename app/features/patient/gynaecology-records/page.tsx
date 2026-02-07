import { useRef, useEffect } from "react";
import { useNavigate } from "react-router";

import { useAppStore } from "@/features/app-shell/context";
import { useSessionStore } from "@/features/session/context";
import { VisitListStore } from "@/features/admin/patientmgmt/gynac/store";
import { VisitListContext } from "@/features/admin/patientmgmt/gynac/context";
import { Header } from "@/features/admin/patientmgmt/gynac/header";
import { Observer } from "mobx-react-lite";
import { PatientViewHeader } from "./view-header";
import { ViewPatientDetails } from "./view-patient";

import { AdminFixedMain, AdminMain, AdminScrollableMain } from "@/features/shared/components/admin-containers/admin-main";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { VisitTable } from "@/features/admin/patientmgmt/gynac/visit-table";

export default function PatientGynaecologyRecordsPage() {
    const navigate = useNavigate();
    const sessionStore = useSessionStore();
    const appStore = useAppStore();
    const storeRef = useRef<VisitListStore | null>(null);

    // Initialize store once
    if (!storeRef.current) {
        storeRef.current = new VisitListStore({ navigate, sessionStore, appStore });
    }

    const store = storeRef.current;
    const patientId = sessionStore.patientUser?.patientId;

    useEffect(() => {
        // Load appointments only if patientId is available
        if (patientId) {
            store.loadAppointments(patientId);
        }
    }, [store, patientId]);

    return (
        <VisitListContext.Provider value={store}>
            <AdminMain>
                <Observer>
                    {() => store.showViewPage ? (
                        <>
                            <PatientViewHeader store={store} />
                            <ViewPatientDetails
                                onBack={() => store.closeView()}
                                data={store.viewData}
                                mode="patient"
                            />
                        </>
                    ) : (
                        <>
                            <Header mode="patient" />
                            <DataTableContainer>
                                <VisitTable store={store as any} mode="patient" />
                            </DataTableContainer>
                        </>
                    )}
                </Observer>
            </AdminMain>
        </VisitListContext.Provider>
    );
}
