import { createContext, useContext } from "react";
import { PatientStore } from "./store";

export const AdminContext = createContext<PatientStore | null>(null);

export const useAdminStore = () => {
    const store = useContext(AdminContext);
    if (!store) {
        throw new Error("useAdminStore must be used within a AdminContext.Provider");
    }
    return store;
};