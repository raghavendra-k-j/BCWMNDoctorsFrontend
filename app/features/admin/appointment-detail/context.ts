
import { createContext, useContext } from "react";
import { AdminAppointmentDetailStore } from "./store";

export const AdminAppointmentDetailContext = createContext<AdminAppointmentDetailStore | null>(null);

export const useAdminAppointmentDetailStore = () => {
    const store = useContext(AdminAppointmentDetailContext);
    if (!store) {
        throw new Error("useAdminAppointmentDetailStore must be used within a AdminAppointmentDetailContext.Provider");
    }
    return store;
};