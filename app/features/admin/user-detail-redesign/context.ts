import { createContext, useContext } from "react";
import { AdminUserDetailStore } from "./store";

export const AdminUserDetailContext = createContext<AdminUserDetailStore | null>(null);

export const useAdminUserDetailStore = () => {
    const store = useContext(AdminUserDetailContext);
    if (!store) {
        throw new Error("useAdminUserDetailStore must be used within a AdminUserDetailContext.Provider");
    }
    return store;
};
