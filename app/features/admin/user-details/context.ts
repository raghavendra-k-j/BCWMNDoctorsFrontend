import { createContext, useContext } from "react";
import { AdminUserDetailsStore } from "./store";

export const AdminUserDetailsContext = createContext<AdminUserDetailsStore | null>(null);

export const useAdminUserDetailsStore = () => {
    const store = useContext(AdminUserDetailsContext);
    if (!store) {
        throw new Error("useAdminUserDetailsStore must be used within a AdminUserDetailsContext.Provider");
    }
    return store;
};