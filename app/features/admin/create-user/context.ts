import { createContext, useContext } from "react";
import { AdminCreateUserStore } from "./store";

export const AdminCreateUserContext = createContext<AdminCreateUserStore | null>(null);

export const useAdminCreateUserStore = () => {
    const store = useContext(AdminCreateUserContext);
    if (!store) {
        throw new Error("useAdminCreateUserStore must be used within a AdminCreateUserContext.Provider");
    }
    return store;
};
