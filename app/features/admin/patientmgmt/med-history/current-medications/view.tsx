import { useEffect, useMemo } from "react";
import { CurrentMedicationsContext } from "./context";
import { CurrentMedicationsStore } from "./store";
import { PrescriptionSection } from "../../gynac/presciption/prescription-section";


export default function CurrentMedicationsView() {
    const store = useMemo(() => new CurrentMedicationsStore(), []);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <CurrentMedicationsContext.Provider value={store}>
            <div className="p-4">
                <h1 className="text-xl font-bold">Current Medications</h1>
                <p className="text-gray-500 mt-2 mb-4">Manage current medications for this patient.</p>
                <PrescriptionSection
                    store={store.prescriptionStore}
                    title="Medications"
                    addButtonText="Add Medication"
                />


            </div>
        </CurrentMedicationsContext.Provider>
    );
}
