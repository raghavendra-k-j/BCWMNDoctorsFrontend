import { createContext, useContext } from "react";
import { AdminNewPatientStore } from "./store";

export const AdminNewPatientContext = createContext<AdminNewPatientStore | null>(null);

export const useAdminNewPatientStore = () => {
    const store = useContext(AdminNewPatientContext);
    if (!store) {
        throw new Error("useAdminNewPatientStore must be used within a AdminNewPatientContext.Provider");
    }
    return store;
};