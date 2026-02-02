import { createContext, useContext } from "react";
import type { UpsertDoctorAvailabilityStore } from "./upsert-store";

export const UpsertDoctorAvailabilityContext = createContext<UpsertDoctorAvailabilityStore | null>(null);

export const useUpsertDoctorAvailabilityStore = () => {
    const store = useContext(UpsertDoctorAvailabilityContext);
    if (!store) {
        throw new Error("useUpsertDoctorAvailabilityStore must be used within a UpsertDoctorAvailabilityContext.Provider");
    }
    return store;
};
