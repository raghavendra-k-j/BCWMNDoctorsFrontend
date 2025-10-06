import { createContext, useContext } from "react";
import { PatientHomeStore } from "./store";

export const PatientHomeContext = createContext<PatientHomeStore | null>(null);

export const usePatientHomeStore = () => {
    const store = useContext(PatientHomeContext);
    if (!store) {
        throw new Error("usePatientHomeStore must be used within a PatientHomeContext.Provider");
    }
    return store;
};