import { createContext, useContext } from "react";
import { AdminEmailTemplateNewStore } from "./store";

export const AdminEmailTemplateNewContext = createContext<AdminEmailTemplateNewStore | null>(null);

export const useAdminEmailTemplateNewStore = () => {
    const store = useContext(AdminEmailTemplateNewContext);
    if (!store) {
        throw new Error("useAdminEmailTemplateNewStore must be used within a AdminEmailTemplateNewContext.Provider");
    }
    return store;
};
