import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { pregnancyNamespace, obstetricHistoryNamespace } from "@/i18n/namespaces";
import { CurrentPregnancyStore } from "@/features/admin/patientmgmt/currentpregnancy/store";
import { ObstetricHistoryStore } from "@/features/common/obs-history/pregnancyoutcome/store";
import { PatientOverviewStore } from "../../store";

export function usePatientOverviewStores(patientId: string | undefined) {
    const { t } = useTranslation([pregnancyNamespace, obstetricHistoryNamespace]);

    const pregStore = useMemo(() => new CurrentPregnancyStore({ t }), [t]);
    const obsStore = useMemo(() => new ObstetricHistoryStore({ t }), [t]);
    const overviewStore = useMemo(() => new PatientOverviewStore(), []);

    useEffect(() => {
        if (patientId) {
            pregStore.loadPregnancyData(patientId);
            obsStore.loadObstetricHistory(patientId);
            overviewStore.fetchOverview(patientId);
        }
    }, [patientId, pregStore, obsStore, overviewStore]);

    return { pregStore, obsStore, overviewStore };
}