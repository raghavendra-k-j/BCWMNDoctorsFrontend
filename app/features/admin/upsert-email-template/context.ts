import { createContext, useContext } from "react";
import { AdminUpsertEmailTemplateStore } from "./store";

export const AdminUpsertEmailTemplateContext = createContext<AdminUpsertEmailTemplateStore | null>(null);

export const useAdminUpsertEmailTemplateStore = () => {
    const store = useContext(AdminUpsertEmailTemplateContext);
    if (!store) {
        throw new Error("useAdminUpsertEmailTemplateStore must be used within a AdminUpsertEmailTemplateContext.Provider");
    }
    return store;
};
