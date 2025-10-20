import { createContext, useContext } from "react";
import type { AdminUpsertRoleStore } from "./store";

export const AdminUpsertRoleContext = createContext<AdminUpsertRoleStore | null>(null);

export const useAdminUpsertRoleStore = () => {
    const store = useContext(AdminUpsertRoleContext);
    if (!store) {
        throw new Error("useAdminUpsertRoleStore must be used within a AdminUpsertRoleContext.Provider");
    }
    return store;
};
