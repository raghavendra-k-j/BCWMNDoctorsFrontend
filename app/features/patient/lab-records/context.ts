import { createContext, useContext } from "react";
import { PatientLabRecordsStore } from "./store";

export const PatientLabRecordsContext = createContext<PatientLabRecordsStore | null>(null);

export const usePatientLabRecordsStore = () => {
    const store = useContext(PatientLabRecordsContext);
    if (!store) {
        throw new Error("usePatientLabRecordsStore must be used within a PatientLabRecordsContext.Provider");
    }
    return store;
};
