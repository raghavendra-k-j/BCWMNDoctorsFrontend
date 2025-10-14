import { createContext, useContext } from "react";
import { AdminNewUserStore } from "./store";

export const AdminNewUserContext = createContext<AdminNewUserStore | null>(null);

export const useAdminNewUserStore = () => {
    const store = useContext(AdminNewUserContext);
    if (!store) {
        throw new Error("useAdminNewUserStore must be used within a AdminNewUserContext.Provider");
    }
    return store;
};
