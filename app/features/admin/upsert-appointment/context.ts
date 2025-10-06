import { createContext, useContext } from "react";
import { UpsertAppointmentStore } from "./store";

export const UpsertAppointmentContext = createContext<UpsertAppointmentStore | null>(null);

export const useUpsertAppointmentStore = () => {
    const store = useContext(UpsertAppointmentContext);
    if (!store) {
        throw new Error("useUpsertAppointmentStore must be used within a UpsertAppointmentContext.Provider");
    }
    return store;
};