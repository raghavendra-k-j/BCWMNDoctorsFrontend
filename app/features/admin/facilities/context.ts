import { createContext, useContext } from "react";
import { FacilitiesStore } from "./store";

export const FacilitiesContext = createContext<FacilitiesStore | null>(null);

export const useFacilitiesStore = () => {
    const store = useContext(FacilitiesContext);
    if (!store) {
        throw new Error("useFacilitiesStore must be used within a FacilitiesContext.Provider");
    }
    return store;
};