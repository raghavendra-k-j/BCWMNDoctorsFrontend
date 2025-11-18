import { createContext, useContext } from "react";
import { RescheduleAppointmentStore } from "./store";

export const RescheduleAppointmentContext = createContext<RescheduleAppointmentStore | null>(null);

export const useRescheduleAppointmentStore = () => {
    const store = useContext(RescheduleAppointmentContext);
    if (!store) {
        throw new Error("useRescheduleAppointmentStore must be used within a RescheduleAppointmentContext.Provider");
    }
    return store;
};