import { createContext, useContext } from "react";
import { PatientProfileStore } from "./store";

export const PatientProfileContext = createContext<PatientProfileStore | null>(null);

export const usePatientProfileStore = () => {
    const store = useContext(PatientProfileContext);
    if (!store) {
        throw new Error("usePatientProfileStore must be used within a PatientProfileContext.Provider");
    }
    return store;
};