import React, { useRef } from "react";
import { PatientProfileContext } from "./context";
import { PatientProfileStore } from "./store";

export default function PatientProfilePage() {
    const storeRef = useRef<PatientProfileStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new PatientProfileStore();
    }

    return (
        <PatientProfileContext.Provider value={storeRef.current}>
            <div>Patient Profile Page</div>
        </PatientProfileContext.Provider>
    );
}