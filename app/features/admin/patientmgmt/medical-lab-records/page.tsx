// features/admin/patientmgmt/medical-lab-records/page.tsx
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { LabRecordsHeader } from "@/features/patient/lab-records/header";
import { LabRecordsTable } from "@/features/patient/lab-records/labrecords";
import {
    PatientLabRecordsContext,
    PatientLabRecordsStore,
} from "@/features/patient/lab-records/store";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { canViewMedicalReport } from "@/features/shared/permissions";
import { patientNamespace } from "@/i18n/namespaces";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";

export default function PatientMedicalRecordsPage() {
    const { t } = useTranslation([patientNamespace]);
    const { patientId } = useParams<{ patientId: string }>();
    const sessionStore = useSessionStore();

    if (!patientId) {
        return <div className="p-4 text-red-500">Error: Patient ID is missing.</div>;
    }

    // Check Permission
    const hasPermission = sessionStore.currentUser.isPatient || (sessionStore.currentUser.isStaff && canViewMedicalReport(sessionStore.adminUser.sessionRole));
    if (!hasPermission) {
        return (<AdminMain scrollable={true} centered={true}>
            <PageForbidden />
        </AdminMain>);
    }

    // Store Init
    const store = useMemo(() => {
        if (!patientId) return null;
        return new PatientLabRecordsStore({
            t,
            patientId,
        });
    }, [patientId, t]);

    // Load records on mount
    useEffect(() => {
        if (store && store.labRecordsListState.isInit) {
            store.loadRecords();
        }
    }, [store]);

    return (
        <PatientLabRecordsContext.Provider value={store}>
            <AdminMain scrollable={false}>
                <LabRecordsHeader />
                <LabRecordsTable />
            </AdminMain>
        </PatientLabRecordsContext.Provider>
    );
}
