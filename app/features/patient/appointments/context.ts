import { createContext, useContext } from "react";
import { PatientAppointmentsStore } from "./store";

export const PatientAppointmentsContext = createContext<PatientAppointmentsStore | null>(null);

export const usePatientAppointmentsStore = () => {
    const store = useContext(PatientAppointmentsContext);
    if (!store) {
        throw new Error("usePatientAppointmentsStore must be used within a PatientAppointmentsContext.Provider");
    }
    return store;
};