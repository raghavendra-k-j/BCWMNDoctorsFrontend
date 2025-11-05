import { createContext, useContext } from "react";
import { StaffListStore } from "./store";

export const StaffListContext = createContext<StaffListStore | null>(null);

export const useStaffListStore = () => {
    const store = useContext(StaffListContext);
    if (!store) {
        throw new Error("useStaffListStore must be used within a StaffListContext.Provider");
    }
    return store;
};