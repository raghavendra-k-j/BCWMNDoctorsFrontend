import type { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { useEffect, useMemo, useState } from "react";
import { MedicalHistoryMenu, MedicalHistoryTab } from "./menu";
import SharedMedicalHistoryView from "./shared-tab/view";
import { MedicalHistoryCategory } from "./domain/models/medical-history-master";
import { MedicalHistoryContext, MedicalHistoryStore, useMedicalHistoryStore } from "./store";


//#region Main Component
export function MedicalHistoryView({ patientId, visitType }: { patientId: string, visitType: VisitInternalCategory }) {
    const store = useMemo(() => new MedicalHistoryStore({ patientId, visitType }), [patientId, visitType]);
    const [activeTab, setActiveTab] = useState<MedicalHistoryTab>(MedicalHistoryTab.OVERVIEW);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <MedicalHistoryContext.Provider value={store}>
            <MedicalHistoryInner activeTab={activeTab} onTabChange={setActiveTab} />
        </MedicalHistoryContext.Provider>
    );
}
//#endregion

function MedicalHistoryInner({ activeTab, onTabChange }: { activeTab: MedicalHistoryTab; onTabChange: (tab: MedicalHistoryTab) => void }) {
    return (
        <div>
            <MedicalHistoryMenu activeTab={activeTab} onTabChange={onTabChange} />

            {/* Standard tabs - use SharedMedicalHistoryView with category */}
            {activeTab === MedicalHistoryTab.SURGICAL_HISTORY && (
                <SharedMedicalHistoryView category={MedicalHistoryCategory.SURGICAL_HISTORY} />
            )}
            {activeTab === MedicalHistoryTab.FAMILY_HISTORY && (
                <SharedMedicalHistoryView category={MedicalHistoryCategory.FAMILY_HISTORY} />
            )}
            {activeTab === MedicalHistoryTab.PERSONAL_HISTORY && (
                <SharedMedicalHistoryView category={MedicalHistoryCategory.PERSONAL_HISTORY} />
            )}
            {activeTab === MedicalHistoryTab.DRUG_ALLERGIES && (
                <SharedMedicalHistoryView category={MedicalHistoryCategory.DRUG_ALLERGIES} />
            )}

            {/* Custom tabs - use separate view components */}
            {activeTab === MedicalHistoryTab.OVERVIEW && (
                <div className="p-4">Overview Content (Custom Tab)</div>
            )}
            {activeTab === MedicalHistoryTab.CURRENT_MEDICATIONS && (
                <div className="p-4">Current Medications Content (Custom Tab)</div>
            )}
        </div>
    );
}