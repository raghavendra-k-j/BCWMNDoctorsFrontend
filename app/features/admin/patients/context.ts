import { createContext, useContext } from "react";
import { PatientsStore } from "./store";

export const PatientsContext = createContext<PatientsStore | null>(null);

export const usePatientsStore = () => {
    const store = useContext(PatientsContext);
    if (!store) {
        throw new Error("usePatientsStore must be used within a PatientsContext.Provider");
    }
    return store;
};