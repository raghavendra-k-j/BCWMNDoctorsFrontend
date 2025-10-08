import { createContext, useContext } from "react";
import { AdminLoginStore } from "./store";

export const AdminLoginContext = createContext<AdminLoginStore | null>(null);

export const useAdminLoginStore = () => {
    const store = useContext(AdminLoginContext);
    if (!store) {
        throw new Error("useAdminLoginStore must be used within a AdminLoginContext.Provider");
    }
    return store;
};