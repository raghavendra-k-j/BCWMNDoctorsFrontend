import { useRef } from "react";
import { PatientLabRecordsContext } from "./context";
import { PatientLabRecordsStore } from "./store";

export default function PatientLabRecordsPage() {
    const storeRef = useRef<PatientLabRecordsStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new PatientLabRecordsStore();
    }

    return (
        <PatientLabRecordsContext.Provider value={storeRef.current}>
            <PageInner />
        </PatientLabRecordsContext.Provider>
    );
}

function PageInner() {
    return (
        <div>
            Patient Lab Records Page
        </div>
    );
}
