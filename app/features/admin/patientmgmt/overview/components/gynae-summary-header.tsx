import { ChevronUp, ChevronDown, Stethoscope } from "lucide-react";
import { cn } from "@/ui/utils/cn";
import { observer } from "mobx-react-lite";
import { usePatientOverviewStore } from "../store";
import { ProfileRiskTags } from "./profile-risk-tags";

interface GynaeSummaryHeaderProps {
    allExpanded: boolean;
    onToggleAll: () => void;
    gynaeRisks?: string[];
}

export const GynaeSummaryHeader = observer(({
    allExpanded,
    onToggleAll,
    gynaeRisks = [],
}: GynaeSummaryHeaderProps) => {
    const overviewStore = usePatientOverviewStore();
    const overview = overviewStore.overviewData;

    // Dynamic risks builder
    const displayRisks = [...gynaeRisks];
    const age = overview?.ageGynae;

    if (age !== null && age !== undefined) {
        if (age > 65) {
            displayRisks.unshift(`Age: ${age} (High Risk)`);
        } else {
            displayRisks.unshift(`Age: ${age}`);
        }
    } else {
        displayRisks.unshift(`Age: -`);
    }

    const totalRisks = (() => {
        let count = displayRisks.filter(risk => risk !== 'Age: -').length;
        if (overview?.medHisMap) {
            const m = overview.medHisMap;
            count += (m["Gynae-Past-Medical-History"]?.length || 0);
            count += (m["Gynae-Surgical-History"]?.length || 0) + (m["Gynae-Surgical-history"]?.length || 0);
            count += (m["Gynae-Family-History"]?.length || 0) + (m["Gynae-Family-history"]?.length || 0);
            count += (m["Gynae-Personal-history"]?.length || 0) + (m["Gynae-Peronal-history"]?.length || 0);
            count += (m["Gynae-Drug-Allergies"]?.length || 0);
        }
        return count;
    })();

    return (
        <div className="flex-none z-20 flex flex-col w-full bg-slate-50/50">
            {/* The main toggle bar */}
            <div
                className="bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 px-4 sm:px-6 py-4 flex items-center justify-between gap-4 cursor-pointer select-none shadow-xl transition-all duration-300 hover:shadow-blue-500/20"
                onClick={onToggleAll}
            >
                {/* LEFT: Title */}
                <div className="flex items-center gap-4 min-w-0 flex-1">
                    <div className="bg-white/20 p-2.5 rounded-xl shadow-inner shrink-0 backdrop-blur-sm">
                        <Stethoscope className="size-5 text-white" />
                    </div>
                    <div className="flex flex-col gap-1.5 min-w-0">
                        <div className="flex items-center gap-2">
                            <h2 className="text-base font-black text-white tracking-tight leading-none uppercase">
                                Gynaecological Risk Summary
                            </h2>
                        </div>
                        <span className="text-[10px] text-blue-100 font-bold uppercase tracking-[0.2em] leading-none opacity-80">
                            Comprehensive Health Overview
                        </span>
                    </div>
                </div>

                {/* RIGHT: Toggle button with labels and chevrons */}
                <div className="flex items-center gap-2 shrink-0 bg-white/10 px-2 py-1 rounded-lg border border-white/10 hover:bg-white/20 transition-all shadow-sm">
                    <span className="text-[9px] text-white font-black uppercase tracking-wider">
                        {allExpanded ? "Collapse" : "Expand All"}
                    </span>
                    <div className="flex flex-col items-center leading-none">
                        <ChevronUp
                            className={cn("size-3 text-white transition-all transform", allExpanded ? "opacity-100 scale-110" : "opacity-40 scale-100")}
                            strokeWidth={3}
                        />
                        <ChevronDown
                            className={cn("size-3 text-white transition-all transform", allExpanded ? "opacity-40 scale-100" : "opacity-100 scale-110")}
                            strokeWidth={3}
                        />
                    </div>
                </div>

            </div>


            {/* The smaller cards row below gynae summary - now collapsible */}
            {allExpanded && (
                <div className="px-5 py-2 border-b border-slate-200 flex flex-col md:flex-row gap-3 items-stretch bg-white animate-in slide-in-from-top-2 duration-200">

                    {/* Card 1: Total Risk Count */}
                    {/* <div className="bg-rose-50 border text-left border-rose-100 rounded-lg p-2 shadow-sm flex flex-col min-w-[100px]">
                        <span className="text-[10px] font-bold text-rose-400 uppercase tracking-tight">Total Risks</span>
                        <span className="text-xl font-black text-rose-700 leading-none">
                            {totalRisks}
                        </span>
                    </div> */}

                    {/* Card 2: Profile Risk Tags */}
                    <div className="bg-white border border-slate-200 rounded-lg p-2 shadow-sm w-fit flex flex-col justify-center min-w-[150px]">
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