import { createContext, useContext } from "react";
import { AdminNotificationSettingsGeneralStore } from "./store";

export const AdminNotificationSettingsGeneralContext = createContext<AdminNotificationSettingsGeneralStore | null>(null);

export const useAdminNotificationSettingsGeneralStore = () => {
    const store = useContext(AdminNotificationSettingsGeneralContext);
    if (!store) {
        throw new Error("useAdminNotificationSettingsGeneralStore must be used within a AdminNotificationSettingsGeneralContext.Provider");
    }
    return store;
};