import { createContext, useContext } from "react";
import { WomanProfileStore } from "./store";

export const WomanProfileContext = createContext<WomanProfileStore | null>(null);

export const usePatientProfileStore = () => {
    const store = useContext(WomanProfileContext);
    if (!store) {
        throw new Error("usePatientProfileStore must be used within a PatientProfileContext.Provider");
    }
    return store;
};