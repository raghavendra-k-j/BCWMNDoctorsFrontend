import { createContext, useContext } from "react";
import { AppointmentNotificationsStore } from "./store";

export const AppointmentNotificationsContext = createContext<AppointmentNotificationsStore | null>(null);

export const useAppointmentNotificationsStore = () => {
    const store = useContext(AppointmentNotificationsContext);
    if (!store) {
        throw new Error("useAppointmentNotificationsStore must be used within a AppointmentNotificationsContext.Provider");
    }
    return store;
};