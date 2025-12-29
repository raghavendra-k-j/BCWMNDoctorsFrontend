import { createContext, useContext } from "react";
import { StaffProfileStore } from "./store";

export const StaffProfileContext = createContext<StaffProfileStore | null>(null);

export function useStaffProfileStore() {
    const context = useContext(StaffProfileContext);
    if (!context) {
        throw new Error("useStaffProfileStore must be used within StaffProfileContext.Provider");
    }
    return context;
}
