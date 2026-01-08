import { useEffect, useMemo } from "react";
import { CurrentMedicationsContext } from "./context";
import { CurrentMedicationsStore } from "./store";
import { PrescriptionSection } from "../../gynac/presciption/prescription-section";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { Pill } from "lucide-react";

export default function CurrentMedicationsView() {
    const store = useMemo(() => new CurrentMedicationsStore(), []);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <CurrentMedicationsContext.Provider value={store}>

            <AdminHeaderContainer className="">
                <AdminPageTitle title="Current Medications" icon={Pill} />
            </AdminHeaderContainer>


            <AdminScrollableContainer>
                <div className="p-6">
                    <PrescriptionSection
                        store={store.prescriptionStore}
                        title="Medications"
                        addButtonText="Add Medication"
                    />
                </div>
            </AdminScrollableContainer>

        </CurrentMedicationsContext.Provider >
    );
}

