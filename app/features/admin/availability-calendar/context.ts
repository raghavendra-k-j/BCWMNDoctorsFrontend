import { createContext, useContext } from "react";
import { AvailabilityCalendarStore } from "./store";

export const AvailabilityCalendarContext = createContext<AvailabilityCalendarStore | null>(null);

export const useAvailabilityCalendarPageStore = () => {
    const store = useContext(AvailabilityCalendarContext);
    if (!store) {
        throw new Error("useAvailabilityCalendarPageStore must be used within a AvailabilityCalendarContext.Provider");
    }
    return store;
};