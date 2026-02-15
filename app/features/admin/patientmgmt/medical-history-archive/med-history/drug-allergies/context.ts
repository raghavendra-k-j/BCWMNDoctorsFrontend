import { createContext, useContext } from "react";
import type { DrugAllergiesStore } from "./store";

export const DrugAllergiesContext = createContext<DrugAllergiesStore | null>(null);

export const useDrugAllergiesStore = () => {
    const context = useContext(DrugAllergiesContext);
    if (!context) {
        throw new Error("useDrugAllergiesStore must be used within DrugAllergiesContext.Provider");
    }
    return context;
};