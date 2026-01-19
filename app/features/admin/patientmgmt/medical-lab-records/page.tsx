// features/admin/patientmgmt/medical-lab-records/page.tsx
import { useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { patientNamespace } from "@/i18n/namespaces";
import {
    PatientLabRecordsContext,
    PatientLabRecordsStore,
} from "@/features/patient/lab-records/store";
import { LabRecordsHeader } from "@/features/patient/lab-records/header";
import { LabRecordsTable } from "@/features/patient/lab-records/labrecords";

export default function PatientMedicalRecordsPage() {
    const { t } = useTranslation([patientNamespace]);
    const { patientId } = useParams<{ patientId: string }>(); // Route: patients/:patientId/medical-records
    const storeRef = useRef<PatientLabRecordsStore | null>(null);

    // Initialize store if patientId exists
    if (!storeRef.current && patientId) {
        storeRef.current = new PatientLabRecordsStore({
            t,
            patientId,
        });
    }

    const store = storeRef.current;

    // Load records on mount
    useEffect(() => {
        if (store && store.labRecordsListState.isInit) {
            store.loadRecords();
        }
    }, [store]);

    if (!patientId) {
        return <div className="p-4 text-red-500">Error: Patient ID is missing.</div>;
    }

    if (!store) {
        return null; // Should not happen if patientId is present
    }

    return (
        <PatientLabRecordsContext.Provider value={store}>
            <AdminFixedMain>
                <LabRecordsHeader />
                <LabRecordsTable />
            </AdminFixedMain>
        </PatientLabRecordsContext.Provider>
    );
}
