import { createContext, useContext } from "react";
import type { DoctorAvailabilityStore } from "./store";

export const DoctorAvailabilityContext = createContext<DoctorAvailabilityStore | null>(null);

export const useDoctorAvailabilityStore = () => {
    const store = useContext(DoctorAvailabilityContext);
    if (!store) {
        throw new Error("useDoctorAvailabilityStore must be used within a DoctorAvailabilityContext.Provider");
    }
    return store;
};
