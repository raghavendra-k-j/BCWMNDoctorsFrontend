import { createContext, useContext } from "react";
import type { DoctorFeeBulkStore } from "./store";

export const DoctorFeeBulkContext = createContext<DoctorFeeBulkStore | null>(null);

export const useDoctorFeeBulkStore = () => {
    const store = useContext(DoctorFeeBulkContext);
    if (!store) {
        throw new Error("useDoctorFeeBulkStore must be used within DoctorFeeBulkContext.Provider");
    }
    return store;
};
