import { createContext, useContext } from "react";
import { AdminUsersListStore } from "./store";

export const AdminUsersListContext = createContext<AdminUsersListStore | null>(null);

export const useAdminUsersListStore = () => {
    const store = useContext(AdminUsersListContext);
    if (!store) {
        throw new Error("useAdminUsersListStore must be used within a AdminUsersListContext.Provider");
    }
    return store;
};