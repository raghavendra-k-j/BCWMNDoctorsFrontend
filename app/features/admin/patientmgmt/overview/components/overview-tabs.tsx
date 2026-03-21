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

        // { key: "reports" as const, label: "Investigations", icon: ClipboardList, count: counts.reports },
    ];

    return (
        <div className="flex-none flex items-center gap-2 bg-white border-b border-slate-100 z-30 px-4 py-2">
            {tabs.map(({ key, label, icon: Icon, count }) => {
                const isActive = activeTab === key;
                let isDisabled = count === 0;

                // SPECIAL RULE: If there is an active pregnancy, the ANC tab should ALWAYS be enabled 
                // because it shows data from other active stores (Pregnancy & Obs Summary)
                if (key === "anc" && hasActivePregnancy) {
                    isDisabled = false;
                }

                return (
                    <button
                        key={key}
                        disabled={isDisabled}
                        onClick={() => !isDisabled && onTabChange(key)}
                        className={cn(
                            "flex items-center gap-1.5 py-1.5 px-3 rounded-md text-xs font-bold transition-all duration-200 whitespace-nowrap",
                            isDisabled
                                ? "cursor-not-allowed opacity-50"
                                : isActive
                                    ? "bg-indigo-600 text-white shadow-sm"
                                    : "hover:bg-indigo-100 hover:text-indigo-700 cursor-pointer"
                        )}
                    >
                        <Icon className="size-3.5 shrink-0" />
                        <span>{label}</span>
                    </button>
                );
            })}
        </div>
    );
}