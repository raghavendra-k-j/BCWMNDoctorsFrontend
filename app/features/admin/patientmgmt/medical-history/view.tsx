import { useEffect, useState } from "react";
import { CurrentMedicationsView } from "./current-medications";
import { VisitScopedCurrentMedicationsView } from "./current-medications-visit-scoped/view";
import { getTabConfig, MedicalHistorySidebar } from "./menu";
import { MedicalHistoryTab } from "./models";
import type { SharedMedicalHistoryStore } from "./shared-tab/store";
import { SharedMedicalHistoryView } from "./shared-tab/view";
import { VisitScopedView } from "./shared-tab/visit-scoped/view";
import type { MedicalHistoryDataStore } from "./store";
import { isVisitScopedTab } from "./utils";

export type MedHistoryViewProps = {
    dataStore: MedicalHistoryDataStore;
}

export function MedicalHistoryView({ dataStore }: MedHistoryViewProps) {
    const [activeTab, setActiveTab] = useState<MedicalHistoryTab>(MedicalHistoryTab.PAST_MEDICAL_HISTORY);
    useEffect(() => {
        dataStore.mount();
        return () => {
            dataStore.unmount();
        };
    }, [dataStore]);
    return (
        <div className="flex flex-row h-full overflow-y-hidden">
            <MedicalHistorySidebar
                activeTab={activeTab}
                onTabChange={setActiveTab}
            />
            <MedicalHistoryTabContent
                activeTab={activeTab}
                dataStore={dataStore}
            />
        </div>
    );
}

function MedicalHistoryTabContent({
    activeTab,
    dataStore,
}: {
    activeTab: MedicalHistoryTab;
    dataStore: MedicalHistoryDataStore;
}) {
    const tabConfig = getTabConfig(activeTab);
    const isVisitScoped = isVisitScopedTab(activeTab, dataStore.visitCategory);
    const renderSharedHistoryView = (store: SharedMedicalHistoryStore) => {
        const ViewComponent = isVisitScoped ? VisitScopedView : SharedMedicalHistoryView;
        return <ViewComponent store={store} tabConfig={tabConfig!} />;
    };

    switch (activeTab) {
        case MedicalHistoryTab.PAST_MEDICAL_HISTORY:
            return renderSharedHistoryView(dataStore.pastMedicalHistoryStore);
        case MedicalHistoryTab.SURGICAL_HISTORY:
            return renderSharedHistoryView(dataStore.surgicalHistoryStore);
        case MedicalHistoryTab.FAMILY_HISTORY:
            return renderSharedHistoryView(dataStore.familyHistoryStore);
        case MedicalHistoryTab.PERSONAL_HISTORY:
            return renderSharedHistoryView(dataStore.personalHistoryStore);
        case MedicalHistoryTab.CURRENT_MEDICATIONS:
            if (isVisitScoped) {
                return <VisitScopedCurrentMedicationsView dataStore={dataStore} tabConfig={tabConfig!} />;
            }
            return <CurrentMedicationsView dataStore={dataStore} tabConfig={tabConfig!} />;
        case MedicalHistoryTab.DRUG_ALLERGIES:
            return renderSharedHistoryView(dataStore.drugAllergiesStore);
        default:
            return null;
    }
}