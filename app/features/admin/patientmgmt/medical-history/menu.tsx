import { RecordButton } from "@/features/transcribe/record-button";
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
    onTabChange,
    onSave,
}: {
    activeTab: MedicalHistoryTab;
    onTabChange: (tab: MedicalHistoryTab) => void;
    onSave: () => void;
}) {
    return (
        <div className="flex items-center justify-between border-b border-gray-200">
            <div className="flex gap-2">
                {TABS.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => onTabChange(tab.id)}
                        className={cn(
                            "px-3 py-1 text-xs font-medium rounded-full transition-all cursor-pointer",
                            activeTab === tab.id
                                ? "bg-primary text-white"
                                : "bg-transparent text-gray-600 hover:bg-gray-100"
                        )}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>
            <div className="flex gap-2">
                <RecordButton
                    prompt="Record medical history notes"
                    onResult={(result) => console.log(result.data)}
                />
                <button
                    onClick={() => onSave()}
                    className="px-3 py-1 text-xs font-medium rounded-full transition-all cursor-pointer bg-primary text-white hover:bg-primary/90"
                >
                    Save
                </button>
            </div>
        </div>
    );
}