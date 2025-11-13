import { createContext, useContext } from "react";
import { StaffCalendarStore } from "./store";

export const StaffCalendarContext = createContext<StaffCalendarStore | null>(null);

export const useStaffCalendarStore = () => {
    const store = useContext(StaffCalendarContext);
    if (!store) {
        throw new Error("useStaffCalendarStore must be used within a StaffCalendarContext.Provider");
    }
    return store;
};