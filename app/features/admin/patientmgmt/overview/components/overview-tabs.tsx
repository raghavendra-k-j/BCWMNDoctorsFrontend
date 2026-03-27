import { useEffect } from "react";
import { Baby, ClipboardList } from "lucide-react";
import { cn } from "@/ui/utils/cn";
import { Tabs, TabsList, TabsTrigger } from "@/ui/components/tabs/tabs";

export type OverviewTab = "anc" | "gynae" | "reports";

interface OverviewTabsProps {
    activeTab: OverviewTab;
    hasActivePregnancy: boolean;
    counts: { gynae: number; anc: number; reports: number };
    onTabChange: (tab: OverviewTab) => void;
}

export function OverviewTabs({ activeTab, hasActivePregnancy, counts, onTabChange }: OverviewTabsProps) {
    const tabs = [
        { key: "gynae" as const, label: "Gynaecological Risk", icon: ClipboardList, count: counts.gynae },
        ...(hasActivePregnancy
            ? [{ key: "anc" as const, label: "ANC/PNC Risk", icon: Baby, count: counts.anc }]
            : []),
    ];

    useEffect(() => {
        // If we are on Gynae but it has no data, automatically switch to ANC or Reports
        // This ensures the user instantly sees the tab that actually has data.
        if (activeTab === "gynae" && counts.gynae === 0) {
            if (hasActivePregnancy) {
                onTabChange("anc");
            } else {
                onTabChange("reports");
            }
        }
    }, [activeTab, counts.gynae, hasActivePregnancy, onTabChange]);

    return (
        <>
            <Tabs
                value={activeTab}
                onValueChange={(v) => onTabChange(v as OverviewTab)}
                className="w-auto"
            >
                <TabsList className="bg-neutral-100/80 h-10 p-1">
                    {tabs.map(({ key, label, icon: Icon, count }) => {
                        let isDisabled = count === 0;

                        // SPECIAL RULE: If there is an active pregnancy, the ANC tab should ALWAYS be enabled 
                        // because it shows data from other active stores (Pregnancy & Obs Summary)
                        if (key === "anc" && hasActivePregnancy) {
                            isDisabled = false;
                        }

                        return (
                            <TabsTrigger
                                key={key}
                                value={key}
                                disabled={isDisabled}
                                className={cn(
                                    "px-4 py-1.5 text-tiny font-bold gap-1.5 transition-all duration-200",
                                    "data-[state=active]:text-indigo-600 data-[state=active]:bg-white",
                                    !isDisabled && "cursor-pointer"
                                )}
                            >
                                <Icon className="size-4 shrink-0" />
                                <span>{label}</span>
                            </TabsTrigger>
                        );
                    })}
                </TabsList>
            </Tabs>
        </>
    );
}