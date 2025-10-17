import React, { createContext, useContext } from "react";
import { PatientLookupStore } from "./patient-lookup-store";

export const PatientLookupContext = createContext<PatientLookupStore | null>(null);

export function usePatientLookupStore(): PatientLookupStore {
    const store = useContext(PatientLookupContext);
    if (!store) {
        throw new Error("usePatientLookupStore must be used within PatientLookupContext.Provider");
    }
    return store;
}