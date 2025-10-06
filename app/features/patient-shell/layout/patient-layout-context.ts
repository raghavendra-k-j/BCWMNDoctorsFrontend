import { createContext, useContext } from "react";
import { PatientLayoutStore } from "./patient-layout-store";

export const PatientLayoutContext = createContext<PatientLayoutStore | null>(null);

export const usePatientLayoutStore = () => {
    const store = useContext(PatientLayoutContext);
    if (!store) {
        throw new Error("usePatientLayoutStore must be used within a PatientLayoutProvider.");
    }
    return store;
};
