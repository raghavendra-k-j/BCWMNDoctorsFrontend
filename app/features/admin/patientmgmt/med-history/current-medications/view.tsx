import { useEffect, useMemo } from "react";
import { useParams } from "react-router";
import { CurrentMedicationsContext } from "./context";
import { CurrentMedicationsStore } from "./store";
import { PrescriptionSection } from "../../gynac/presciption/prescription-section";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { Pill } from "lucide-react";
import { PatientVisitType, useOptPatientVisitContext } from "../../patient-visit-context";
import { useGynacMedicalHistorySave } from "../../gynac/utils/context/gynac-medical-history-context";

export default function CurrentMedicationsView() {
    const store = useMemo(() => new CurrentMedicationsStore(), []);
    const { patientId } = useParams();
    const patientVisitContext = useOptPatientVisitContext();
    const gynacSaveContext = useGynacMedicalHistorySave();

    useEffect(() => {
        if (patientId) {
            store.mount(patientId);

            if (patientVisitContext?.visitType === PatientVisitType.GYNAE && gynacSaveContext) {
                store.isGynacVisit = true;
                store.onGynacSync = (data) => {
                    gynacSaveContext.saveCurrentMedications(data);
                };
            }
        }
        return () => store.unmount();
    }, [store, patientId, patientVisitContext?.visitType, gynacSaveContext]);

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

