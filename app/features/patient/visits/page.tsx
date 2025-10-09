import { useRef } from "react";
import { PatientVisitsContext } from "./context";
import { PatientVisitsStore } from "./store";

export default function PatientVisitsPage() {
    const storeRef = useRef<PatientVisitsStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new PatientVisitsStore();
    }

    return (
        <PatientVisitsContext.Provider value={storeRef.current}>
            <PageInner />
        </PatientVisitsContext.Provider>
    );
}

function PageInner() {
    return (
        <div>
            Patient Visits Page
        </div>
    );
}
