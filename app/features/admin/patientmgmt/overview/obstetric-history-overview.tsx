import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { ObstetricHistoryStore } from "@/features/common/obs-history/pregnancyoutcome/store";
import { ObstetricHistoryContext } from "@/features/common/obs-history/context";
import { ObstetricHistorySection } from "@/features/common/obs-history/pregnancyoutcome/obs-history";
import { usePatientDetailsStore } from "../details/context";
import { Observer } from "mobx-react-lite";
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
                "flex items-center justify-center gap-1 px-3 py-1 text-sm font-bold border rounded-md tabular-nums shadow-sm",
                bgColor,
                fgColor,
                borderColor
            )}
        >
            <span className="opacity-70 uppercase font-black">{countLabel}</span>
            <span>{countValue || 0}</span>
        </span>
    );
}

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
                    {() => {
                        const s = store.obsSummaryStore;
                        return (
                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                                <CountPill
                                    countLabel="G"
                                    countValue={s.gravida.value}
                                    bgColor="bg-green-50"
                                    fgColor="text-green-700"
                                    borderColor="border-green-200"
                                />
                                <CountPill
                                    countLabel="P"
                                    countValue={s.para.value}
                                    bgColor="bg-blue-50"
                                    fgColor="text-blue-700"
                                    borderColor="border-blue-200"
                                />
                                <CountPill
                                    countLabel="A"
                                    countValue={s.totalAbortions.value}
                                    bgColor="bg-red-50"
                                    fgColor="text-red-700"
                                    borderColor="border-red-200"
                                />
                                <CountPill
                                    countLabel="L"
                                    countValue={s.totalLivingChildren.value}
                                    bgColor="bg-yellow-50"
                                    fgColor="text-yellow-700"
                                    borderColor="border-yellow-200"
                                />
                                <CountPill
                                    countLabel="E"
                                    countValue={s.totalEctopic.value}
                                    bgColor="bg-purple-50"
                                    fgColor="text-purple-700"
                                    borderColor="border-purple-200"
                                />
                                <CountPill
                                    countLabel="M"
                                    countValue={s.totalMiscarriages.value}
                                    bgColor="bg-orange-50"
                                    fgColor="text-orange-700"
                                    borderColor="border-orange-200"
                                />
                            </div>
                        );
                    }}
                </Observer>
                <ObstetricHistorySection readonly={true} />
            </div>
        </ObstetricHistoryContext.Provider>
    );
};
