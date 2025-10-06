import { createContext, useContext } from "react";
import { AdminLayoutStore } from "./admin-layout-store";

export const AdminLayoutContext = createContext<AdminLayoutStore | null>(null);

export const useAdminLayoutStore = () => {
    const store = useContext(AdminLayoutContext);
    if (!store) {
        throw new Error("useAdminLayoutStore must be used within an AdminLayoutProvider.");
    }
    return store;
};