import { useEffect, useMemo } from "react";
import { useParams } from "react-router";
import { CurrentMedicationsContext } from "./context";
import { CurrentMedicationsStore } from "./store";
import { PrescriptionSection } from "../../gynac/presciption/prescription-section";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { Pill } from "lucide-react";

export default function CurrentMedicationsView() {
    const store = useMemo(() => new CurrentMedicationsStore(), []);
    const { patientId } = useParams();

    useEffect(() => {
        if (patientId) {
            store.mount(patientId);
        }
        return () => store.unmount();
    }, [store, patientId]);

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
                        entityName="Medication"
                    />
                </div>
            </AdminScrollableContainer>

        </CurrentMedicationsContext.Provider >
    );
}

