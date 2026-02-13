import { cn } from "@/ui/utils/cn";

export enum MedicalHistoryTab {
    OVERVIEW = "overview",
    SURGICAL_HISTORY = "surgical-history",
    FAMILY_HISTORY = "family-history",
    PERSONAL_HISTORY = "personal-history",
    CURRENT_MEDICATIONS = "current-medications",
    DRUG_ALLERGIES = "drug-allergies",
}

const TABS: { id: MedicalHistoryTab; label: string }[] = [
    { id: MedicalHistoryTab.OVERVIEW, label: "Overview" },
    { id: MedicalHistoryTab.SURGICAL_HISTORY, label: "Surgical History" },
    { id: MedicalHistoryTab.FAMILY_HISTORY, label: "Family History" },
    { id: MedicalHistoryTab.PERSONAL_HISTORY, label: "Personal History" },
    { id: MedicalHistoryTab.CURRENT_MEDICATIONS, label: "Current Medications" },
    { id: MedicalHistoryTab.DRUG_ALLERGIES, label: "Drug Allergies" },
];

export function MedicalHistoryMenu({
    activeTab,
    onTabChange
}: {
    activeTab: MedicalHistoryTab;
    onTabChange: (tab: MedicalHistoryTab) => void;
}) {
    return (
        <div className="flex border-b border-gray-200">
            {TABS.map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id)}
                    className={cn(
                        "px-4 py-2 text-sm font-medium border-b-2 border-transparent transition-all",
                        activeTab === tab.id
                            ? "border-primary text-primary"
                            : "border-transparent text-gray-600 hover:text-gray-900"
                    )}
                >
                    {tab.label}
                </button>
            ))}
        </div>
    );
}
