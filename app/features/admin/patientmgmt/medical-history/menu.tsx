import {
    History,
    Pill,
    Scissors,
    TriangleAlert,
    UserRound,
    Users
} from "lucide-react";
import type { TFunction } from "i18next";
import { medHistoryNamespace } from "@/i18n/namespaces";
import { NavTabItem, type NavTabItemConfig } from "./components";
import { MedicalHistoryTab } from "./models";


function buildTabs(t: TFunction): NavTabItemConfig<MedicalHistoryTab>[] {
    return [
        {
            id: MedicalHistoryTab.PAST_MEDICAL_HISTORY,
            label: t("tabs.pastMedicalHistory", { ns: medHistoryNamespace }),
            icon: History,
            iconFg: "text-red-600",
            badgeBg: "bg-red-100",
            badgeFg: "text-red-700"
        },
        {
            id: MedicalHistoryTab.SURGICAL_HISTORY,
            label: t("tabs.surgicalHistory", { ns: medHistoryNamespace }),
            icon: Scissors,
            iconFg: "text-purple-600",
            badgeBg: "bg-purple-100",
            badgeFg: "text-purple-700"
        },
        {
            id: MedicalHistoryTab.FAMILY_HISTORY,
            label: t("tabs.familyHistory", { ns: medHistoryNamespace }),
            icon: Users,
            iconFg: "text-green-600",
            badgeBg: "bg-green-100",
            badgeFg: "text-green-700"
        },
        {
            id: MedicalHistoryTab.PERSONAL_HISTORY,
            label: t("tabs.personalHistory", { ns: medHistoryNamespace }),
            icon: UserRound,
            iconFg: "text-orange-600",
            badgeBg: "bg-orange-100",
            badgeFg: "text-orange-700"
        },
        {
            id: MedicalHistoryTab.CURRENT_MEDICATIONS,
            label: t("tabs.currentMedications", { ns: medHistoryNamespace }),
            icon: Pill,
            iconFg: "text-teal-600",
            badgeBg: "bg-teal-100",
            badgeFg: "text-teal-700"
        },
        {
            id: MedicalHistoryTab.DRUG_ALLERGIES,
            label: t("tabs.drugAllergies", { ns: medHistoryNamespace }),
            icon: TriangleAlert,
            iconFg: "text-yellow-600",
            badgeBg: "bg-yellow-100",
            badgeFg: "text-yellow-700"
        },
    ];
}

export function getTabConfig(tab: MedicalHistoryTab, t: TFunction): NavTabItemConfig<MedicalHistoryTab> | undefined {
    return buildTabs(t).find(item => item.id === tab);
}

export function MedicalHistorySidebar({
    activeTab,
    onTabChange,
    t,
}: {
    activeTab: MedicalHistoryTab;
    onTabChange: (tab: MedicalHistoryTab) => void;
    t: TFunction;
}) {
    const tabs = buildTabs(t);
    return (
        <div className="flex flex-col border-r border-default min-w-[200px] bg-surface">
            {tabs.map((tab) => (
                <NavTabItem
                    key={tab.id}
                    tab={tab}
                    isActive={activeTab === tab.id}
                    onClick={() => onTabChange(tab.id)}
                />
            ))}
        </div>
    );
}

export { MedicalHistoryTab };
