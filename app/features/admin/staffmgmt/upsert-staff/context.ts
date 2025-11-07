import { createContext, useContext } from "react";
import type { StaffUpsertStore } from "./store";

export const StaffUpsertContext = createContext<StaffUpsertStore | null>(null);

export const useStaffUpsertStore = () => {
    const store = useContext(StaffUpsertContext);
    if (!store) {
        throw new Error("useStaffUpsertStore must be used within a StaffUpsertContext.Provider");
    }
    return store;
};