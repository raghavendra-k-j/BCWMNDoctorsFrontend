import { createContext, useContext } from "react";
import { AppointmentsStore } from "./store";

export const AppointmentsContext = createContext<AppointmentsStore | null>(null);

export const useAppointmentsStore = () => {
    const store = useContext(AppointmentsContext);
    if (!store) {
        throw new Error("useAppointmentsStore must be used within a AppointmentsContext.Provider");
    }
    return store;
};