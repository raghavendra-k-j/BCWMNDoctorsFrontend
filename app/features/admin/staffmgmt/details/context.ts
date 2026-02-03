import { createContext, useContext } from "react";
import { StaffDetailsStore } from "./store";

//Code Review: COMPLETED
export const StaffDetailsContext = createContext<StaffDetailsStore | null>(null);
export const useStaffDetailsStore = () => {
    const store = useContext(StaffDetailsContext);
    if (!store) {
        throw new Error("useStaffDetailsStore must be used within a StaffDetailsContext.Provider");
    }
    return store;
};
