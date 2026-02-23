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

function getProcessedComplications(risks: string | null, remarks: string | null, originalApiData?: any): Array<{ name: string; isRisk: boolean; management: string }> {
    if (originalApiData?.risks && Array.isArray(originalApiData.risks) && originalApiData.risks.length > 0) {
        return originalApiData.risks.map((r: any) => ({
            name: r.complication,
            isRisk: r.isRisk !== undefined ? r.isRisk : true,
            management: r.planOfmanagement || "-"
        }));
    }

    const riskSet = new Set((risks || "").split(",").map(s => s.trim()).filter(Boolean));
    const complications: Array<{ name: string; isRisk: boolean; management: string }> = [];

    const remarksToParse = String(originalApiData?.remarks || remarks || "");
    const remarksParts = remarksToParse.split("; ");
    remarksParts.forEach(part => {
        if (part.includes(": Plan:")) {
            const [name, rest] = part.split(": Plan:");
            const riskName = name.replace("Comp: ", "").trim();
            complications.push({
                name: riskName,
                isRisk: riskSet.has(riskName),
                management: rest.trim()
            });
            riskSet.delete(riskName);
        } else if (part.includes("Comp:") && !part.includes("Plan:")) {
            const riskName = part.replace("Comp: ", "").trim();
            if (riskSet.has(riskName)) {
                complications.push({
                    name: riskName,
                    isRisk: true,
                    management: "-"
                });
                riskSet.delete(riskName);
            }
        }
    });

    if (riskSet.size > 0) {
        riskSet.forEach(risk => {
            complications.push({ name: risk, isRisk: true, management: "-" });
        });
    }

    return complications;
}

export const ObstetricComplicationsTable = observer(({ store }: { store: ObstetricHistoryStore }) => {
    if (!store.loadState.isLoaded) return null;

    const allComplications: Array<{
        pregnancyNo: string | number;
        year: string;
        complication: string;
        isRisk: boolean;
        management: string;
    }> = [];

    store.ObstetricHistory.forEach(row => {
        const comps = getProcessedComplications(row.risks.value, row.remarks.value, row.originalApiData);
        comps.forEach((rc) => {
            allComplications.push({
                pregnancyNo: row.pregnancyNo.value || "-",
                year: row.pregnancyYear.value || "-",
                complication: rc.name,
                isRisk: rc.isRisk,
                management: rc.management
            });
        });
    });

    if (allComplications.length === 0) {
        return null;
    }

    return (
        <DetailPanelCard className="w-full flex flex-col overflow-hidden h-auto border-none shadow-none bg-transparent rounded-none">
            <DetailPanelContent className="p-0 flex-1 overflow-x-auto overflow-y-auto max-h-[600px]">
                <Table className="w-full">
                    <TableHeader className="bg-transparent">
                        <TableRow className="border-b bg-transparent hover:bg-transparent">
                            <TableHead className="w-[150px] text-primary font-bold">Pregnancy No.</TableHead>
                            <TableHead className="min-w-[200px] text-primary font-bold">Complication</TableHead>
                            <TableHead className="w-[150px] text-primary font-bold text-center">Marked As Risk?</TableHead>
                            <TableHead className="min-w-[250px] text-primary font-bold">Plan of Management</TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {allComplications.map((riskItem, idx) => (
                            <TableRow key={idx}>
                                <TableCell className="align-top font-semibold whitespace-nowrap">
                                    {riskItem.pregnancyNo} {riskItem.year !== "-" && riskItem.year ? `(${riskItem.year})` : ""}
                                </TableCell>
                                <TableCell className="align-top">
                                    <div className="text-destructive font-semibold text-sm leading-relaxed whitespace-pre-wrap">
                                        {riskItem.complication}
                                    </div>
                                </TableCell>
                                <TableCell className="align-top text-center">
                                    <span className={cn(
                                        "px-2 py-0.5 text-[10px] font-bold border rounded-none uppercase inline-flex",
                                        riskItem.isRisk
                                            ? "bg-green-100 text-green-700 border-green-300"
                                            : "bg-gray-100 text-gray-500 border-gray-200"
                                    )}>
                                        {riskItem.isRisk ? "YES" : "NO"}
                                    </span>
                                </TableCell>
                                <TableCell className="align-top text-default italic whitespace-normal break-words">
                                    {riskItem.management || "-"}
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
    const patientId = patientDetailsStore.patientId;

    const store = useMemo(() => new ObstetricHistoryStore({ t }), [t]);

    useEffect(() => {
        if (patientId) {
            store.loadObstetricHistory(patientId);
        }
    }, [patientId, store]);

    return (
        <ObstetricHistoryContext.Provider value={store}>
            <div >
                <Observer>
                    {() => (
                        <div >
                            <ObstetricComplicationsTable store={store} />
                        </div>
                    )}
                </Observer>
            </div>
        </ObstetricHistoryContext.Provider>
    );
};
