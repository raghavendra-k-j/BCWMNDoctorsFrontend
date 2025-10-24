import { createContext, useContext } from "react";
import { AdminNotificationSettingsWhatsappStore } from "./store";

export const AdminNotificationSettingsWhatsappContext = createContext<AdminNotificationSettingsWhatsappStore | null>(null);

export const useAdminNotificationSettingsWhatsappStore = () => {
    const store = useContext(AdminNotificationSettingsWhatsappContext);
    if (!store) {
        throw new Error("useAdminNotificationSettingsWhatsappStore must be used within a AdminNotificationSettingsWhatsappContext.Provider");
    }
    return store;
};