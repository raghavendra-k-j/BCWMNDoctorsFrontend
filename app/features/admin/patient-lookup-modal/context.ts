import { createContext, useContext } from "react";
import { PatientLookupModalStore } from "./store";

export const PatientLookupModalContext = createContext<PatientLookupModalStore | null>(null);

export const usePatientLookupModalStore = (): PatientLookupModalStore => {
    const store = useContext(PatientLookupModalContext);
    if (!store) {
        throw new Error("usePatientLookupModalStore must be used within PatientLookupModalContext.Provider");
    }
    return store;
};