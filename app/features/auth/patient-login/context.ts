import { createContext, useContext } from "react";
import { PatientLoginStore } from "./store";

export const PatientLoginContext = createContext<PatientLoginStore | null>(null);

export const usePatientLoginStore = () => {
    const store = useContext(PatientLoginContext);
    if (!store) {
        throw new Error("usePatientLoginStore must be used within a PatientLoginContext.Provider");
    }
    return store;
};