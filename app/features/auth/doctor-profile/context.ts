import { createContext, useContext } from "react";
import { DoctorProfileStore } from "./store";

export const DoctorProfileContext = createContext<DoctorProfileStore | null>(null);

export function useDoctorProfileStore() {
    const context = useContext(DoctorProfileContext);
    if (!context) {
        throw new Error("useDoctorProfileStore must be used within DoctorProfileContext.Provider");
    }
    return context;
}
