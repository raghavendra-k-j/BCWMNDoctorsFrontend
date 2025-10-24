import { createContext, useContext } from "react";
import { AdminNotificationSettingsStore } from "./store";

export const AdminNotificationSettingsContext = createContext<AdminNotificationSettingsStore | null>(null);

export const useAdminNotificationSettingsStore = () => {
    const store = useContext(AdminNotificationSettingsContext);
    if (!store) {
        throw new Error("useAdminNotificationSettingsStore must be used within a AdminNotificationSettingsContext.Provider");
    }
    return store;
};