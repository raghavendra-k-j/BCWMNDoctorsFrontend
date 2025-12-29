import { createContext, useContext } from "react";
import type { AdminRootStore } from "./store";

export const AdminRootContext = createContext<AdminRootStore | null>(null);

export const useAdminRootStore = () => {
    const store = useContext(AdminRootContext);
    if (!store) {
        throw new Error("useAdminRootStore must be used within a AdminRootContext.Provider");
    }
    return store;
};
