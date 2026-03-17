import { Baby, Stethoscope, ClipboardList } from "lucide-react";
import { cn } from "@/ui/utils/cn";

export type OverviewTab = "anc" | "gynae" | "reports";

interface OverviewTabsProps {
    activeTab: OverviewTab;
    hasActivePregnancy: boolean;
    counts: { gynae: number; anc: number; reports: number };
    onTabChange: (tab: OverviewTab) => void;
}

export function OverviewTabs({ activeTab, hasActivePregnancy, counts, onTabChange }: OverviewTabsProps) {
    const tabs = [

        { key: "gynae" as const, label: "Gynae Risk", icon: Stethoscope, count: counts.gynae }, ...(hasActivePregnancy
            ? [{ key: "anc" as const, label: "ANC Risk", icon: Baby, count: counts.anc }]
            : []),

        { key: "reports" as const, label: "Investigations", icon: ClipboardList },
    ];

    return (
        <div className="flex-none flex items-center gap-2 bg-white border-b border-slate-100 z-30 px-4 py-2">
            {tabs.map(({ key, label, icon: Icon, count }) => {
                const isActive = activeTab === key;
                return (
                    <button
                        key={key}
                        onClick={() => onTabChange(key)}
                        className={cn(
                            "flex items-center gap-1.5 py-1.5 px-3 rounded-md text-[11px] font-bold transition-all duration-200 whitespace-nowrap cursor-pointer",
                            isActive
                                ? "bg-indigo-600 text-white shadow-sm"
                                : "text-slate-500 hover:text-slate-700 hover:bg-slate-100"
                        )}
                    >
                        <Icon className="size-3.5 shrink-0" />
                        <span>{label}</span>
                        {/* <span
                            className={cn(
                                "text-[9px] font-black px-1.5 py-0.5 rounded leading-none",
                                isActive ? "bg-white/25 text-white" : "bg-slate-100 text-slate-500"
                            )}
                        >
                            {count}
                        </span> */}
                    </button>
                );
            })}
        </div>
    );
}