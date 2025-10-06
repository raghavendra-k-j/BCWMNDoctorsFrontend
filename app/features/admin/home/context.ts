import { createContext, useContext } from "react";
import { AdminHomeStore } from "./store";

export const AdminHomeContext = createContext<AdminHomeStore | null>(null);

export const useAdminHomeStore = () => {
    const store = useContext(AdminHomeContext);
    if (!store) {
        throw new Error("useAdminHomeStore must be used within a AdminHomeContext.Provider");
    }
    return store;
};