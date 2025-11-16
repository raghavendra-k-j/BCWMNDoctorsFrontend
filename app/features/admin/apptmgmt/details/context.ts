import { createContext, useContext } from "react";
import { AppointmentDetailsStore } from "../apptmgmt/details/store";

export const AppointmentDetailsContext = createContext<AppointmentDetailsStore | null>(null);

export const useAppointmentDetailsStore = () => {
    const store = useContext(AppointmentDetailsContext);
    if (!store) {
        throw new Error("useAppointmentDetailsStore must be used within a AppointmentDetailsContext.Provider");
    }
    return store;
};