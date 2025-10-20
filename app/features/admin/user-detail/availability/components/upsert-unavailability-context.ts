import { createContext, useContext } from "react";
import type { UpsertUserUnavailabilityStore } from "./upsert-unavailability-store";

export const UpsertUserUnavailabilityContext = createContext<UpsertUserUnavailabilityStore | null>(null);

export const useUpsertUserUnavailabilityStore = () => {
    const store = useContext(UpsertUserUnavailabilityContext);
    if (!store) {
        throw new Error("useUpsertUserUnavailabilityStore must be used within a UpsertUserUnavailabilityContext.Provider");
    }
    return store;
};
