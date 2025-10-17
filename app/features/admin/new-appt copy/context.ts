import { createContext, useContext } from "react";
import { NewAppointmentStore as AdminNewAppointmentStore } from "./store";

export const AdminNewAppointmentContext = createContext<AdminNewAppointmentStore | null>(null);

export const useAdminNewAppointmentStore = () => {
    const store = useContext(AdminNewAppointmentContext);
    if (!store) {
        throw new Error("useAdminNewAppointmentStore must be used within a AdminNewAppointmentContext.Provider");
    }
    return store;
};