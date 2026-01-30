import { Observer } from "mobx-react-lite";
import AppointmentDetails from "./appdetails/appointment";
import LastVisitStatus from "./lastvisit/lastvisit";
import { useConsultationFormStore } from "./context";

export function ConsultationRightPanel() {
    const store = useConsultationFormStore();

    return (
        <>
            <AppointmentDetails patientId={store.currentPatientId || undefined} />

            <Observer>
                {() => {
                    const patientId = store.currentPatientId;
                    const visitId = store.lastVisitId;
                    const visitNumber = store.visitForm.visitNumber.value;

                    if (visitNumber === "1") {
                        return (
                            <div className="text-xs text-gray-500 p-3">
                                No previous visit data available (First Visit)
                            </div>
                        );
                    }

                    if (!patientId || !visitId) {
                        return (
                            <div className="text-xs text-gray-500 p-3">
                                No previous visit data available
                            </div>
                        );
                    }

                    return (
                        <LastVisitStatus
                            patientId={patientId}
                            visitId={visitId}
                        />
                    );
                }}
            </Observer>
        </>
    );
}
