import { ObstetricHistoryContext } from "@/features/common/obs-history/context";
import { ObstetricHistoryStore } from "@/features/common/obs-history/pregnancyoutcome/store";
import { ObstetricHistoryView } from "@/features/common/obs-history/view";
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { canViewObstetricHistory } from "@/features/shared/permissions";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";

export default function AdminObstetricHistoryPage() {
    const { t } = useTranslation([obstetricHistoryNamespace]);
    const { patientId } = useParams<{ patientId: string }>();
    const storeRef = useRef<ObstetricHistoryStore | null>(null);
    const sessionStore = useSessionStore();

    // Check Permission
    const hasPermission = canViewObstetricHistory(sessionStore.adminUser.sessionRole);
    if(!hasPermission) {
        return (<AdminMain centered scrollable>
            <PageForbidden />
        </AdminMain>);
    }

    if (!storeRef.current) {
        storeRef.current = new ObstetricHistoryStore({ t });
    }

    if (!patientId) {
        return <div className="p-4 text-red-500">Error: Patient ID is missing.</div>;
    }
    

    return (
        <ObstetricHistoryContext.Provider value={storeRef.current}>
            <ObstetricHistoryView patientId={patientId} />
        </ObstetricHistoryContext.Provider>
    );
}