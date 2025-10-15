import { createContext, useContext } from "react";
import { AdminEmailTemplatesSettingStore } from "./store";

export const AdminEmailTemplatesSettingContext = createContext<AdminEmailTemplatesSettingStore | null>(null);

export const useAdminEmailTemplatesSettingStore = () => {
    const store = useContext(AdminEmailTemplatesSettingContext);
    if (!store) {
        throw new Error("useAdminEmailTemplatesSettingStore must be used within a AdminEmailTemplatesSettingContext.Provider");
    }
    return store;
};