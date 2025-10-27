import { createContext, useContext } from "react";
import type { UpsertDoctorUnavailabilityStore } from "./upsert-store";

export const UpsertDoctorUnavailabilityContext = createContext<UpsertDoctorUnavailabilityStore | null>(null);

export const useUpsertDoctorUnavailabilityStore = () => {
    const store = useContext(UpsertDoctorUnavailabilityContext);
    if (!store) {
        throw new Error("useUpsertDoctorUnavailabilityStore must be used within a UpsertDoctorUnavailabilityContext.Provider");
    }
    return store;
};