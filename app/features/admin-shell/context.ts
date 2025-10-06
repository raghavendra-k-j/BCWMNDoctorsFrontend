import { createContext, useContext } from "react";
import { AdminStore } from "./store";

export const AdminContext = createContext<AdminStore | null>(null);

export const useAdminStore = () => {
    const store = useContext(AdminContext);
    if (!store) {
        throw new Error("useAdminStore must be used within a AdminContext.Provider");
    }
    return store;
};