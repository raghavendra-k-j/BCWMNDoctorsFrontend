import { createContext, useContext } from "react";
import { StaffUnavailabilityStore } from "./store";

export const StaffUnavailabilityContext = createContext<StaffUnavailabilityStore | null>(null);

export const useStaffUnavailabilityStore = () => {
    const store = useContext(StaffUnavailabilityContext);
    if (!store) {
        throw new Error("useStaffUnavailabilityStore must be used within a StaffUnavailabilityContext.Provider");
    }
    return store;
};