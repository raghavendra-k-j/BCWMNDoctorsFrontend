import { createContext, useContext } from "react";
import { PatientVisitsStore } from "./store";

export const PatientVisitsContext = createContext<PatientVisitsStore | null>(null);

export const usePatientVisitsStore = () => {
    const store = useContext(PatientVisitsContext);
    if (!store) {
        throw new Error("usePatientVisitsStore must be used within a PatientVisitsContext.Provider");
    }
    return store;
};
