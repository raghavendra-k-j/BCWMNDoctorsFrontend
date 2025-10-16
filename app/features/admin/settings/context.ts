import { createContext, useContext } from "react";
import { AdminSettingsStore } from "./store";

export const AdminSettingsContext = createContext<AdminSettingsStore | null>(null);

export const useAdminSettingsStore = () => {
    const store = useContext(AdminSettingsContext);
    if (!store) {
        throw new Error("useAdminSettingsStore must be used within a AdminSettingsContext.Provider");
    }
    return store;
};