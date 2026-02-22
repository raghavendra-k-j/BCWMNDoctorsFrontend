import { ChevronUp, ChevronDown, User } from "lucide-react";
import { formatDate } from "@/core/utils/date-fmt";
import { cn } from "@/ui/utils/cn";
import type { CurrentPregnancyStore } from "@/features/admin/patientmgmt/currentpregnancy/store";
import type { ObstetricHistoryStore } from "@/features/common/obs-history/pregnancyoutcome/store";

interface AncSummaryHeaderProps {
    pregStore: CurrentPregnancyStore;
    obsStore: ObstetricHistoryStore;
    allExpanded: boolean;
    onToggleAll: () => void;
}

export function AncSummaryHeader({
    pregStore,
    obsStore,
    allExpanded,
    onToggleAll,
}: AncSummaryHeaderProps) {
    const { obsSummaryStore } = obsStore;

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
    ];

    return (
        <div
            className="flex-none z-20 bg-indigo-600 shadow-lg px-5 py-3 flex items-center justify-between gap-4 cursor-pointer select-none"
            onClick={onToggleAll}
        >
            {/* LEFT: Title + GPLEA badges */}
            <div className="flex items-center gap-3 min-w-0">
                <div className="bg-white/20 p-2 rounded-lg shadow-inner shrink-0">
                    <User className="size-4 text-white" />
                </div>
                <div className="flex flex-col gap-1 min-w-0">
                    <h2 className="text-sm font-bold text-white tracking-tight leading-none">
                        ANC Risk Summary
                    </h2>
                    <div className="flex flex-wrap gap-1.5">
                        {gpleaLabels.map(({ label, value }) => (
                            <span
                                key={label}
                                className="bg-white/10 border border-white/20 px-2 py-0.5 rounded text-[10px] font-black tracking-wider text-white"
                            >
                                {label} {value || 0}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {/* CENTER: LMP / EDD / Scan EDD */}
            <div className="flex items-center gap-2 shrink-0">
                {datePills.map(({ label, value }) => (
                    <div
                        key={label}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 border border-white/10 text-[11px] text-white"
                    >
                        <span className="text-indigo-200 font-bold uppercase opacity-80 text-[9px]">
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
                <span className="text-[10px] text-white/60 font-semibold">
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
    );
}