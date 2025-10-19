import { createContext, useContext } from "react";
import { FacilityUnavailabilityStore } from "./store";

export const FacilityUnavailabilityContext = createContext<FacilityUnavailabilityStore | null>(null);

export const useFacilityUnavailabilityStore = () => {
    const store = useContext(FacilityUnavailabilityContext);
    if (!store) {
        throw new Error("useFacilityUnavailabilityStore must be used within a FacilityUnavailabilityContext.Provider");
    }
    return store;
};