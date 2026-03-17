import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { ObstetricHistoryStore } from "@/features/common/obs-history/pregnancyoutcome/store";
import { ObstetricHistoryContext } from "@/features/common/obs-history/context";
import { ObstetricHistorySection } from "@/features/common/obs-history/pregnancyoutcome/obs-history";
import { usePatientDetailsStore } from "../details/context";
import { Observer, observer } from "mobx-react-lite";
import { cn } from "@/ui/utils/cn";
import {
    DetailPanelCard,
    DetailPanelContent,
} from "@/features/shared/components/card/detail-panel-card";
import { usePatientOverviewStore } from "./store";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/ui/components/table";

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

export const ObstetricComplicationsTable = observer(() => {
    const overviewStore = usePatientOverviewStore();
    const records = overviewStore.obstetricHistory;

    console.log("ObstetricComplicationsTable records:", records, "Loading:", overviewStore.isLoading);

    if (overviewStore.isLoading) {
        return <div className="p-4 text-center">Loading overview data...</div>;
    }

    if (records.length === 0) {
        return <div className="p-4 text-center text-sm text-slate-500">No obstetric history records found dynamically.</div>;
    }

    return (
        <DetailPanelCard className="w-full flex flex-col overflow-hidden h-auto border-none shadow-none bg-transparent rounded-none">
            <DetailPanelContent className="p-0 flex-1 overflow-x-auto overflow-y-auto max-h-[600px]">
                <Table className="w-full">
                    <TableHeader className="bg-transparent">
                        <TableRow className="border-b bg-transparent hover:bg-transparent">
                            <TableHead className="text-primary font-bold">Complication</TableHead>
                            {/* <TableHead className="w-[150px] text-primary font-bold text-center">Marked As Risk</TableHead> */}
                            <TableHead className="text-primary font-bold">Plan of Management</TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {records.map((item, idx) => (
                            <TableRow key={idx}>
                                <TableCell className="align-top">
                                    <div className="text-sm leading-relaxed whitespace-pre-wrap">
                                        {item.risk}
                                    </div>
                                </TableCell>
                                <TableCell className="align-top text-default italic whitespace-normal break-words">
                                    {item.planOfManagement || "-"}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </DetailPanelContent>
        </DetailPanelCard>
    );
});


export const ObstetricHistoryOverview = () => {
    const { t } = useTranslation([obstetricHistoryNamespace]);
    const patientDetailsStore = usePatientDetailsStore();
    const overviewStore = usePatientOverviewStore();
    const patientId = patientDetailsStore.patientId;

    const store = useMemo(() => new ObstetricHistoryStore({ t }), [t]);

    useEffect(() => {
        if (patientId) {
            store.loadObstetricHistory(patientId);
            overviewStore.fetchOverview(patientId);
        }
    }, [patientId, store, overviewStore]);

    return (
        <ObstetricHistoryContext.Provider value={store}>
            <div className="flex flex-col gap-4">
                <Observer>
                    {() => (
                        <div className="flex flex-col gap-2">
                            <ObstetricComplicationsTable />
                        </div>
                    )}
                </Observer>
            </div>
        </ObstetricHistoryContext.Provider>
    );
};
