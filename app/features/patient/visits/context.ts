import { createContext, useContext } from "react";
import { VisitStore } from "./store";

export const PatientVisitsContext = createContext<VisitStore | null>(null);

export const useVisitStore = (): VisitStore => {
    const store = useContext(PatientVisitsContext);
    if (!store) {
        throw new Error("useVisitStore must be used within a PatientVisitsContext.Provider");
    }
    return store;
};
