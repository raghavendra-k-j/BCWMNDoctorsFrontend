import { ChevronUp, ChevronDown, Baby } from "lucide-react";
import { formatDate } from "@/core/utils/date-fmt";
import { cn } from "@/ui/utils/cn";
import type { CurrentPregnancyStore } from "@/features/admin/patientmgmt/currentpregnancy/store";
import type { ObsSummaryStore } from "@/features/common/obs-history/obs-summary/store";
import { ProfileRiskTags } from "./profile-risk-tags";
import { observer } from "mobx-react-lite";
import { usePatientOverviewStore } from "../store";

interface AncSummaryHeaderProps {
    pregStore: CurrentPregnancyStore;
    obsSummaryStore: ObsSummaryStore;
    allExpanded: boolean;
    onToggleAll: () => void;
    pregnancyRisks?: string[];
}

export const AncSummaryHeader = observer(({
    pregStore,
    obsSummaryStore,
    allExpanded,
    onToggleAll,
    pregnancyRisks = [],
}: AncSummaryHeaderProps) => {
    const overviewStore = usePatientOverviewStore();
    const overview = overviewStore.overviewData;
    const age = overview?.ageAnc;

    const gpleaLabels = [
        { label: "G", value: obsSummaryStore.gravida.value },
        { label: "P", value: obsSummaryStore.para.value },
        { label: "L", value: obsSummaryStore.totalLivingChildren.value },
        { label: "E", value: obsSummaryStore.totalEctopic.value },
        { label: "A", value: obsSummaryStore.totalAbortions.value },
    ];

    const datePills = [
        { label: "LMP", value: pregStore.lmpDate?.value },
        { label: "EDD", value: pregStore.eddDate?.value },
        { label: "Scan EDD", value: pregStore.scanEddDate?.value },
    ].filter(pill => !!pill.value);

    // Build risk tags dynamically from overview data
    const displayRisks = [...pregnancyRisks];
    const rh = overview?.rhFactor;

    if (age !== null && age !== undefined) {
        if (age < 18 || age > 35) {
            displayRisks.unshift(`Age: ${age} (High Risk)`);
        } else {
            displayRisks.unshift(`Age: ${age}`);
        }
    } else {
        displayRisks.unshift(`Age: -`);
    }

    if (rh?.toLowerCase().includes("-ve")) {
        displayRisks.unshift(`Rh Status: ${rh} (High Risk)`);
    } else if (rh) {
        displayRisks.unshift(`Rh Status: ${rh}`);
    }

    const totalRisks = (() => {
        let count = displayRisks.filter(risk => risk !== 'Age: -').length;
        if (overview) {
            count += (overview.obstetricHistory?.length || 0);

            if (overview.medHisMap) {
                const m = overview.medHisMap;
                count += (m["ANC-Past-Medical-History"]?.length || 0) + (m["ANC-Past-Medical-history"]?.length || 0);
                count += (m["ANC-Surgical-History"]?.length || 0) + (m["ANC-Surgical-history"]?.length || 0);
                count += (m["ANC-Family-History"]?.length || 0) + (m["ANC-Family-history"]?.length || 0);
                count += (m["ANC-Personal-history"]?.length || 0) + (m["ANC-Personal-History"]?.length || 0);
                count += (m["ANC-Drug-Allergies"]?.length || 0);
            }

            const riskVisits = (overview.visitHistory || []).filter(
                (record) => record.risks && record.risks.trim() !== ""
            );
            count += riskVisits.length;
        }
        return count;
    })();

    return (
        <div className="flex-none z-20 flex flex-col w-full bg-slate-50/50">
            {/* The main toggle bar */}
            <div
                className="bg-indigo-600 px-6 py-4 flex items-center justify-between gap-4 cursor-pointer select-none shadow-lg transition-all duration-300 hover:bg-indigo-700"
                onClick={onToggleAll}
            >
                {/* LEFT: Title + GPLEA badges */}
                <div className="flex items-center gap-3 min-w-0">
                    <div className="bg-white/20 p-2 rounded-lg shadow-inner shrink-0">
                        <Baby className="size-4 text-white" />
                    </div>
                    <div className="flex flex-col gap-1 min-w-0">
                        <h2 className="text-s font-bold text-white tracking-tight leading-none">
                            ANC Risk Summary
                        </h2>
                        {gpleaLabels.some(item => !!item.value) && (
                            <div className="flex flex-wrap gap-1.5">
                                {gpleaLabels
                                    .filter(({ value }) => !!value)
                                    .map(({ label, value }) => (
                                        <span
                                            key={label}
                                            className="bg-white/10 border border-white/20 px-2 py-0.5 rounded text-tiny font-black tracking-wider text-white"
                                        >
                                            {label} {value}
                                        </span>
                                    ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* CENTER: LMP / EDD / Scan EDD */}
                <div className="flex items-center gap-2 shrink-0">
                    {datePills.map(({ label, value }) => (
                        <div
                            key={label}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 border border-white/10 text-[11px] text-white"
                        >
                            <span className="text-indigo-200 font-bold uppercase opacity-80 text-tiny">
                                {label}
                            </span>
                            <span className="font-black">
                                {value instanceof Date ? formatDate(value) : value || "—"}
                            </span>
                        </div>
                    ))}
                </div>

                {/* RIGHT: Expand / Collapse all toggle */}
                <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-xxs text-white/60 font-semibold">
                        {allExpanded ? "Collapse All" : "Expand All"}
                    </span>
                    <div className="bg-white/15 rounded-lg px-1.5 py-1 hover:bg-white/25 transition-colors flex flex-col items-center leading-none">
                        <ChevronUp
                            className={cn("size-3 text-white transition-opacity", allExpanded ? "opacity-100" : "opacity-40")}
                            strokeWidth={3}
                        />
                        <ChevronDown
                            className={cn("size-3 text-white transition-opacity", allExpanded ? "opacity-40" : "opacity-100")}
                            strokeWidth={3}
                        />
                    </div>
                </div>
            </div>

            {/* The smaller cards row below anc summary - now collapsible */}
            {allExpanded && (
                <div className="px-5 py-2 border-b border-slate-200 flex flex-col md:flex-row gap-3 items-stretch bg-white animate-in slide-in-from-top-2 duration-200">
                    {/* Card 1: Total Risk */}
                    <div className="bg-rose-50 border text-left border-rose-100 rounded-lg p-2 shadow-sm flex flex-col min-w-[100px]">
                        <span className="text-[10px] font-bold text-rose-400 uppercase tracking-tight">Total Risks</span>
                        <span className="text-xl font-black text-rose-700 leading-none">
                            {totalRisks}
                        </span>
                    </div>

                    {/* Card 2: Profile Risks */}
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2 shadow-sm flex-1 flex flex-col justify-center">
                        {displayRisks.length > 0 ? (
                            <ProfileRiskTags risks={displayRisks} />
                        ) : (
                            <span className="text-xs text-slate-400 font-medium">No profile risks identified</span>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
});