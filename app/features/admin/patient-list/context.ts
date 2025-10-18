import { createContext, useContext } from "react";
import { AdminPatientsListStore } from "./store";

export const AdminPatientsListContext = createContext<AdminPatientsListStore | null>(null);

export const useAdminPatientsListStore = () => {
    const store = useContext(AdminPatientsListContext);
    if (!store) {
        throw new Error("useAdminPatientsListStore must be used within a AdminPatientsListContext.Provider");
    }
    return store;
};