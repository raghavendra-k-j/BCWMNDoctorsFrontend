import { createContext, useContext } from "react";
import { StaffAvailabilityStore } from "./store";

export const StaffAvailabilityContext = createContext<StaffAvailabilityStore | null>(null);

export const useStaffAvailabilityStore = () => {
    const store = useContext(StaffAvailabilityContext);
    if (!store) {
        throw new Error("useStaffAvailabilityStore must be used within a StaffAvailabilityContext.Provider");
    }
    return store;
};