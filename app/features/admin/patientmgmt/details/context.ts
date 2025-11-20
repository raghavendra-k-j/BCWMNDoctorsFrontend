import { createContext, useContext } from "react";
import { PatientDetailsStore } from "./store";

export const PatientDetailsContext = createContext<PatientDetailsStore | null>(null);

export const usePatientDetailsStore = () => {
    const store = useContext(PatientDetailsContext);
    if (!store) {
        throw new Error("usePatientDetailsStore must be used within a PatientDetailsContext.Provider");
    }
    return store;
};
