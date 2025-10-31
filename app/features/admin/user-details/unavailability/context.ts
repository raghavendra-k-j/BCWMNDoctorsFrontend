import { createContext, useContext } from "react";
import type { DoctorUnavailabilityStore } from "./store";

export const DoctorUnavailabilityContext = createContext<DoctorUnavailabilityStore | null>(null);

export const useDoctorUnavailabilityStore = () => {
    const store = useContext(DoctorUnavailabilityContext);
    if (!store) {
        throw new Error("useDoctorUnavailabilityStore must be used within a DoctorUnavailabilityContext.Provider");
    }
    return store;
};
