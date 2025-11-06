import { createContext, useContext } from "react";
import type { RoleUpsertStore as RoleUpsertStore } from "./role-upsert-store";

export const RoleUpsertContext = createContext<RoleUpsertStore | null>(null);

export const useRoleUpsertStore = () => {
    const store = useContext(RoleUpsertContext);
    if (!store) {
        throw new Error("useRoleUpsertStore must be used within a RoleUpsertContext.Provider");
    }
    return store;
};