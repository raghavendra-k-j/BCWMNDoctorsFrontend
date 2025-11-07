import { createContext, useContext } from "react";
import { StaffProfileStore } from "./store";

export const StaffProfileContext = createContext<StaffProfileStore | null>(null);

export const useStaffProfileStore = () => {
    const store = useContext(StaffProfileContext);
    if (!store) {
        throw new Error("useStaffProfileStore must be used within a StaffProfileContext.Provider");
    }
    return store;
};