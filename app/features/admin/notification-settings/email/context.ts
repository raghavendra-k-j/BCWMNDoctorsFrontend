import { createContext, useContext } from "react";
import { AdminNotificationSettingsEmailStore } from "./store";

export const AdminNotificationSettingsEmailContext = createContext<AdminNotificationSettingsEmailStore | null>(null);

export const useAdminNotificationSettingsEmailStore = () => {
    const store = useContext(AdminNotificationSettingsEmailContext);
    if (!store) {
        throw new Error("useAdminNotificationSettingsEmailStore must be used within a AdminNotificationSettingsEmailContext.Provider");
    }
    return store;
};