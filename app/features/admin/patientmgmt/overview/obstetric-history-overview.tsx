import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { ObstetricHistoryStore } from "@/features/common/obs-history/pregnancyoutcome/store";
import { ObstetricHistoryContext } from "@/features/common/obs-history/context";
import { ObstetricHistorySection } from "@/features/common/obs-history/pregnancyoutcome/obs-history";
import { usePatientDetailsStore } from "../details/context";
import { Observer, observer } from "mobx-react-lite";
import { cn } from "@/ui/utils/cn";

function CountPill({
    countLabel,
    countValue,
    bgColor,
    fgColor,
    borderColor
}: {
    countLabel: string;
    countValue: string | number | undefined;
    bgColor: string;
    fgColor: string;
    borderColor: string;
}) {
    return (
        <span
            className={cn(
                "flex items-center justify-center gap-0.5 px-1 py-0.5 text-xs font-semibold border rounded-sm tabular-nums",
                bgColor,
                fgColor,
                borderColor
            )}
        >
            {countLabel}{countValue || 0}
        </span>
    );
}

export const ObstetricSummaryBadges = observer(({
    obsSummaryStore
}: {
    obsSummaryStore: any
}) => {
    const s = obsSummaryStore;
    const hasData = s.gravida.value || s.para.value || s.totalAbortions.value ||
        s.totalLivingChildren.value || s.totalEctopic.value || s.totalMiscarriages.value;

    if (!hasData) return null;

    return (
        <div className="flex items-center gap-1 bg-white/50 p-0.5 rounded-lg border border-slate-200/50 shadow-inner">
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-bold">
                {s.gravida.value && <span className="text-green-600">G{s.gravida.value}</span>}
                {s.para.value && <span className="text-blue-600">P{s.para.value}</span>}
                {s.totalAbortions.value && <span className="text-red-600">A{s.totalAbortions.value}</span>}
                {s.totalLivingChildren.value && <span className="text-yellow-600">L{s.totalLivingChildren.value}</span>}
                {s.totalEctopic.value && <span className="text-purple-600">E{s.totalEctopic.value}</span>}
                {s.totalMiscarriages.value && <span className="text-orange-600">M{s.totalMiscarriages.value}</span>}
            </div>
        </div>
    );
});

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
                <Observer>
                    {() => (
                        <div className="flex flex-col gap-6">
                            <ObstetricHistorySection readonly={true} />
                        </div>
                    )}
                </Observer>
            </div>
        </ObstetricHistoryContext.Provider>
    );
};
