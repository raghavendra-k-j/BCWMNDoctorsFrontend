import { createContext, useContext } from "react";
import { AppointmentPaymentsStore } from "./store";

export const AppointmentPaymentsContext = createContext<AppointmentPaymentsStore | null>(null);

export const useAppointmentPaymentsStore = () => {
    const store = useContext(AppointmentPaymentsContext);
    if (!store) {
        throw new Error("useAppointmentPaymentsStore must be used within a AppointmentPaymentsContext.Provider");
    }
    return store;
};