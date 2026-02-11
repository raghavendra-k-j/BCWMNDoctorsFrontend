import { useRef } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { ObstetricHistoryContext } from "@/features/common/obs-history/context";
import { ObstetricHistoryStore } from "@/features/common/obs-history/pregnancyoutcome/store";
import { ObstetricHistoryView } from "@/features/common/obs-history/view";

export default function AdminObstetricHistoryPage() {
    const { t } = useTranslation([obstetricHistoryNamespace]);
    const { patientId } = useParams<{ patientId: string }>();
    const storeRef = useRef<ObstetricHistoryStore | null>(null);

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
