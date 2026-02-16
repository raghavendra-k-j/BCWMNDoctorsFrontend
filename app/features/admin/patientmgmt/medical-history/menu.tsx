import {
    History,
    Pill,
    Scissors,
    TriangleAlert,
    UserRound,
    Users
} from "lucide-react";
import { NavTabItem, type NavTabItemConfig } from "./components";

export enum MedicalHistoryTab {
    OVERVIEW = "overview",
    PAST_HISTORY = "past-history",
    SURGICAL_HISTORY = "surgical-history",
    FAMILY_HISTORY = "family-history",
    PERSONAL_HISTORY = "personal-history",
    CURRENT_MEDICATIONS = "current-medications",
    DRUG_ALLERGIES = "drug-allergies",
}

export const TABS: NavTabItemConfig<MedicalHistoryTab>[] = [
    { 
        id: MedicalHistoryTab.PAST_HISTORY, 
        label: "Past Medical History", 
        icon: History, 
        iconFg: "text-red-600",
        badgeBg: "bg-red-100",
        badgeFg: "text-red-700"
    },
    { 
        id: MedicalHistoryTab.SURGICAL_HISTORY, 
        label: "Surgical History", 
        icon: Scissors, 
        iconFg: "text-purple-600",
        badgeBg: "bg-purple-100",
        badgeFg: "text-purple-700"
    },
    { 
        id: MedicalHistoryTab.FAMILY_HISTORY, 
        label: "Family History", 
        icon: Users, 
        iconFg: "text-green-600",
        badgeBg: "bg-green-100",
        badgeFg: "text-green-700"
    },
    { 
        id: MedicalHistoryTab.PERSONAL_HISTORY, 
        label: "Personal History", 
        icon: UserRound, 
        iconFg: "text-orange-600",
        badgeBg: "bg-orange-100",
        badgeFg: "text-orange-700"
    },
    { 
        id: MedicalHistoryTab.CURRENT_MEDICATIONS, 
        label: "Current Medications", 
        icon: Pill, 
        iconFg: "text-teal-600",
        badgeBg: "bg-teal-100",
        badgeFg: "text-teal-700"
    },
    { 
        id: MedicalHistoryTab.DRUG_ALLERGIES, 
        label: "Drug Allergies", 
        icon: TriangleAlert, 
        iconFg: "text-yellow-600",
        badgeBg: "bg-yellow-100",
        badgeFg: "text-yellow-700"
    },
];

export function getTabConfig(tab: MedicalHistoryTab): NavTabItemConfig<MedicalHistoryTab> | undefined {
    return TABS.find(t => t.id === tab);
}

//#region Sidebar
export function MedicalHistorySidebar({
    activeTab,
    onTabChange,
}: {
    activeTab: MedicalHistoryTab;
    onTabChange: (tab: MedicalHistoryTab) => void;
}) {
    return (
        <div className="flex flex-col border-r border-default min-w-[200px] bg-surface">
            {TABS.map((tab) => (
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
//#endregion