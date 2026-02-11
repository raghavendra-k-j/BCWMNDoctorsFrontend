import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { ObstetricHistoryContext } from "@/features/common/obs-history/context";
import { ObstetricHistoryStore } from "@/features/common/obs-history/pregnancyoutcome/store";
import { ObstetricHistoryView } from "@/features/common/obs-history/view";
import { useSessionStore } from "@/features/session/context";

export default function PatientObstetricHistoryPage() {
    const { t } = useTranslation([obstetricHistoryNamespace]);
    const sessionStore = useSessionStore();
    const patientId = sessionStore.patientUser.userId;
    const storeRef = useRef<ObstetricHistoryStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new ObstetricHistoryStore({ t });
    }

    if (!patientId) {
        return <div className="p-4 text-red-500">Error: Not logged in or patient ID missing.</div>;
    }

    return (
        <ObstetricHistoryContext.Provider value={storeRef.current}>
            <ObstetricHistoryView patientId={patientId} readonly={true} />
        </ObstetricHistoryContext.Provider>
    );
}
