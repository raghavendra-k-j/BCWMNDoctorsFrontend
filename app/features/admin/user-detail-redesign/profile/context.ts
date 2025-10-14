import { createContext, useContext } from "react";
import { AdminUserProfileStore } from "./store";

export const AdminUserProfileContext = createContext<AdminUserProfileStore | null>(null);

export const useAdminUserProfileStore = () => {
    const store = useContext(AdminUserProfileContext);
    if (!store) {
        throw new Error("useAdminUserProfileStore must be used within a AdminUserProfileContext.Provider");
    }
    return store;
};
