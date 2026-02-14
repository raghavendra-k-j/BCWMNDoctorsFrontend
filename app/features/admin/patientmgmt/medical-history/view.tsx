import { useState } from "react";
import type { NavTabItemConfig } from "./components";
import { CurrentMedicationsView } from "./current-medications";
import type { MedicalHistoryDataStore } from "./data-provider";
import { getTabConfig, MedicalHistorySidebar, MedicalHistoryTab } from "./menu";
import { OverviewTab } from "./overview/view";
import { SharedMedicalHistoryView } from "./shared-tab/view";

export function MedicalHistoryView({ dataStore }: { dataStore: MedicalHistoryDataStore; }) {
    const [activeTab, setActiveTab] = useState<MedicalHistoryTab>(MedicalHistoryTab.PAST_HISTORY);
    return (
        <div className="flex flex-row h-full overflow-y-hidden">
            <MedicalHistorySidebar activeTab={activeTab} onTabChange={setActiveTab} />
            <MedicalHistoryTabContent activeTab={activeTab} dataStore={dataStore} />
        </div>
    );
}

function MedicalHistoryTabContent({ activeTab, dataStore }: { activeTab: MedicalHistoryTab; dataStore: MedicalHistoryDataStore; }) {
    const tabConfig = getTabConfig(activeTab);
    switch (activeTab) {
        case MedicalHistoryTab.OVERVIEW:
            return (<OverviewTab />);
        case MedicalHistoryTab.PAST_HISTORY:
            return (<SharedMedicalHistoryView
                store={dataStore.pastMedicalHistoryStore}
                tabConfig={tabConfig!}
            />);
        case MedicalHistoryTab.SURGICAL_HISTORY:
            return (<SharedMedicalHistoryView
                store={dataStore.surgicalHistoryStore}
                tabConfig={tabConfig!}
            />);
        case MedicalHistoryTab.FAMILY_HISTORY:
            return (<SharedMedicalHistoryView
                store={dataStore.familyHistoryStore}
                tabConfig={tabConfig!}
            />);
        case MedicalHistoryTab.PERSONAL_HISTORY:
            return (<SharedMedicalHistoryView
                store={dataStore.personalHistoryStore}
                tabConfig={tabConfig!}
            />);
        case MedicalHistoryTab.CURRENT_MEDICATIONS:
            return (<CurrentMedicationsView
                dataStore={dataStore}
                tabConfig={tabConfig!}
            />);
        case MedicalHistoryTab.DRUG_ALLERGIES:
            return (<SharedMedicalHistoryView
                store={dataStore.drugAllergiesStore}
                tabConfig={tabConfig!}
            />);
        default:
            return null;
    }
}
