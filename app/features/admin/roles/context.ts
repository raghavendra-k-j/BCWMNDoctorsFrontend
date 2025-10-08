import { createContext, useContext } from "react";
import { AdminRolesStore } from "./store";

export const AdminRolesContext = createContext<AdminRolesStore | null>(null);

export const useAdminRolesStore = () => {
    const store = useContext(AdminRolesContext);
    if (!store) {
        throw new Error("useAdminRolesStore must be used within a AdminRolesContext.Provider");
    }
    return store;
};