import { createContext, useContext } from "react";
import type { PatientDetailsStore } from "./store";

export const PatientDetailsContext = createContext<PatientDetailsStore | null>(null);
export const usePatientDetailsStore = () => {
    const context = useContext(PatientDetailsContext);
    if (!context) {
        throw new Error("usePatientDetailsStore must be used within a PatientDetailsProvider");
    }
    return context;
}