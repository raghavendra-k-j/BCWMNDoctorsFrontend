import { createContext, useContext } from "react";
import { CancelAppointmentStore } from "./store";

export const CancelAppointmentContext = createContext<CancelAppointmentStore | null>(null);

export const useCancelAppointmentStore = () => {
    const store = useContext(CancelAppointmentContext);
    if (!store) {
        throw new Error("useCancelAppointmentStore must be used within a CancelAppointmentContext.Provider");
    }
    return store;
};