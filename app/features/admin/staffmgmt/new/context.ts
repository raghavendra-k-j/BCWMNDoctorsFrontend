import { createContext, useContext } from "react";
import type { AdminNewStaffStore } from "./store";

export const AdminNewStaffContext = createContext<AdminNewStaffStore | null>(null);

export const useAdminNewStaffStore = () => {
    const store = useContext(AdminNewStaffContext);
    if (!store) {
        throw new Error("useAdminNewStaffStore must be used within AdminNewStaffProvider");
    }
    return store;
};
