import { useRef, useEffect } from "react";
import { useNavigate } from "react-router";

import { useSessionStore } from "@/features/session/context";
import { VisitListStore } from "@/features/admin/patientmgmt/gynac/store";
import { VisitListContext } from "@/features/admin/patientmgmt/gynac/context";
import { Header } from "@/features/admin/patientmgmt/gynac/header";

import { AdminFixedMain, AdminMain, AdminScrollableMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { VisitTable } from "@/features/admin/patientmgmt/gynac/visit-table";

export default function PatientGynaecologyRecordsPage() {
    const navigate = useNavigate();
    const sessionStore = useSessionStore();
    const storeRef = useRef<VisitListStore | null>(null);

    // Initialize store once
    if (!storeRef.current) {
        storeRef.current = new VisitListStore({ navigate, sessionStore });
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
                <Header mode="patient" />
                <AdminDataTableContainer>
                    <VisitTable store={store as any} mode="patient" />
                </AdminDataTableContainer>
            </AdminMain>
        </VisitListContext.Provider>
    );
}
