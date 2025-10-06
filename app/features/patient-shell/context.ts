import { createContext, useContext } from "react";
import { PatientStore } from "./store";

export const PatientContext = createContext<PatientStore | null>(null);

export const usePatientStore = () => {
    const store = useContext(PatientContext);
    if (!store) {
        throw new Error("usePatientStore must be used within a PatientContext.Provider");
    }
    return store;
};