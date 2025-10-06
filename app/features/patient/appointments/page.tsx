import React from "react";
import { PatientAppointmentsContext } from "./context";
import { PatientAppointmentsStore } from "./store";

export default function PatientAppointmentsPage() {
    const storeRef = React.useRef<PatientAppointmentsStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new PatientAppointmentsStore();
    }

    return (
        <PatientAppointmentsContext.Provider value={storeRef.current}>
            <div>Patient Appointments Page</div>
        </PatientAppointmentsContext.Provider>
    );
}