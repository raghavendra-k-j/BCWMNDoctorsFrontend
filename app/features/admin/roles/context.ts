import { createContext, useContext } from "react";
import { AdminRolesListStore } from "./store";

export const AdminRolesListContext = createContext<AdminRolesListStore | null>(null);

export const useAdminRolesListStore = () => {
    const store = useContext(AdminRolesListContext);
    if (!store) {
        throw new Error("useAdminRolesListStore must be used within a AdminRolesListContext.Provider");
    }
    return store;
};