import { createContext, useContext } from "react";

export type PatientVisitContextType = {
    visitType: PatientVisitType;
}
export enum PatientVisitType {
    ANC = "ANC",
    GYNAE = "GYNAE",

}

export const PatientVisitContext = createContext<PatientVisitContextType | null>(null);
export const useOptPatientVisitContext = () => useContext(PatientVisitContext);

export const usePatientVisitContext = () => {
    const context = useContext(PatientVisitContext);
    if (!context) {
        throw new Error("usePatientVisitContext must be used within a PatientVisitContextProvider");
    }
    return context;
}

