import { createContext, useContext } from "react";
import type { DoctorFeeListStore } from "./store";

export const DoctorFeeListContext = createContext<DoctorFeeListStore | null>(null);

export function useDoctorFeeListStore() {
    const context = useContext(DoctorFeeListContext);
    if (!context) {
        throw new Error("useDoctorFeeListStore must be used within a DoctorFeeListContext.Provider");
    }
    return context;
}
