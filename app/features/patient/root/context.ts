import { createContext, useContext } from "react";
import type { PatientRootStore } from "./store";

export const PatientRootContext = createContext<PatientRootStore | null>(null);

export const usePatientRootStore = () => {
    const store = useContext(PatientRootContext);
    if (!store) {
        throw new Error("usePatientRootStore must be used within a PatientRootContext.Provider");
    }
    return store;
};
