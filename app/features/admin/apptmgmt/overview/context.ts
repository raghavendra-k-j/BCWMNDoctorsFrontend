import { createContext, useContext } from "react";
import { AppointmentOverviewStore } from "./store";

export const AppointmentOverviewContext = createContext<AppointmentOverviewStore | null>(null);

export const useAppointmentOverviewStore = () => {
    const store = useContext(AppointmentOverviewContext);
    if (!store) {
        throw new Error("useAppointmentOverviewStore must be used within a AppointmentOverviewContext.Provider");
    }
    return store;
};