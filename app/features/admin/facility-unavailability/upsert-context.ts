import { createContext, useContext } from "react";
import type { UpsertFacilityUnavailabilityStore } from "./upsert-store";

export const UpsertFacilityUnavailabilityContext = createContext<UpsertFacilityUnavailabilityStore | null>(null);

export const useUpsertFacilityUnavailabilityStore = () => {
    const store = useContext(UpsertFacilityUnavailabilityContext);
    if (!store) {
        throw new Error("useUpsertFacilityUnavailabilityStore must be used within a UpsertFacilityUnavailabilityContext.Provider");
    }
    return store;
};