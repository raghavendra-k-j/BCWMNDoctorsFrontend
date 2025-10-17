import { createContext, useContext } from "react";
import { AppointmentsListStore } from "./store";

export const AppointmentsListContext = createContext<AppointmentsListStore | null>(null);

export const useAppointmentsListStore = () => {
    const store = useContext(AppointmentsListContext);
    if (!store) {
        throw new Error("useAppointmentsListStore must be used within a AppointmentsListContext.Provider");
    }
    return store;
};