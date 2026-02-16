import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { ObstetricHistoryStore } from "@/features/common/obs-history/pregnancyoutcome/store";
import { ObstetricHistoryContext } from "@/features/common/obs-history/context";
import { ObstetricSummarySection } from "@/features/common/obs-history/obs-summary/obs-summary";
import { ObstetricHistorySection } from "@/features/common/obs-history/pregnancyoutcome/obs-history";
import { usePatientDetailsStore } from "../details/context";

export const ObstetricHistoryOverview = () => {
    const { t } = useTranslation([obstetricHistoryNamespace]);
    const patientDetailsStore = usePatientDetailsStore();
    const patientId = patientDetailsStore.patientId;

    const store = useMemo(() => new ObstetricHistoryStore({ t }), [t]);

    useEffect(() => {
        if (patientId) {
            store.loadObstetricHistory(patientId);
        }
    }, [patientId, store]);

    return (
        <ObstetricHistoryContext.Provider value={store}>
            <div className="flex flex-col gap-6">
                <ObstetricSummarySection readonly={true} />
                <ObstetricHistorySection readonly={true} />
            </div>
        </ObstetricHistoryContext.Provider>
    );
};
