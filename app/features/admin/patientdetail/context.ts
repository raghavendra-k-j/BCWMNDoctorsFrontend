import { createContext, useContext } from "react";
import { PatientDetailStore } from "./store";

export const PatientDetailsContext = createContext<PatientDetailStore | null>(null);
export const usePatientDetailsContext = () => {
    const context = useContext(PatientDetailsContext);
    if (!context) {
        throw new Error("usePatientDetailsContext must be used within PatientDetailProvider");
    }
    return context;
};