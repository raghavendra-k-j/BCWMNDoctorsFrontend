import { createContext, useContext } from "react";
import { AdminNotificationSettingsSMSStore } from "./store";

export const AdminNotificationSettingsSMSContext = createContext<AdminNotificationSettingsSMSStore | null>(null);

export const useAdminNotificationSettingsSMSStore = () => {
    const store = useContext(AdminNotificationSettingsSMSContext);
    if (!store) {
        throw new Error("useAdminNotificationSettingsSMSStore must be used within a AdminNotificationSettingsSMSContext.Provider");
    }
    return store;
};