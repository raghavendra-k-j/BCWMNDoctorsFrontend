import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { pregnancyNamespace, obstetricHistoryNamespace } from "@/i18n/namespaces";
import { CurrentPregnancyStore } from "@/features/admin/patientmgmt/currentpregnancy/store";
import { ObsSummaryStore } from "@/features/common/obs-history/obs-summary/store";
import { PatientOverviewStore } from "../../store";

export function usePatientOverviewStores(patientId: string | undefined) {
    const { t } = useTranslation([pregnancyNamespace, obstetricHistoryNamespace]);

    const pregStore = useMemo(() => new CurrentPregnancyStore({ t }), [t]);
    const obsSummaryStore = useMemo(() => new ObsSummaryStore({ t }), [t]);
    const overviewStore = useMemo(() => new PatientOverviewStore(), []);

    useEffect(() => {
        if (patientId) {
            pregStore.loadPregnancyData(patientId);
            obsSummaryStore.loadSummary(patientId); // Load only the summary to populate GPLEA numbers
            overviewStore.fetchOverview(patientId);
        }
    }, [patientId, pregStore, obsSummaryStore, overviewStore]);

    return { pregStore, obsSummaryStore, overviewStore };
}