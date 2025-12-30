import { createContext, useContext } from "react";
import type { DrugAllergiesStore } from "./store";

export const DrugAllergiesContext = createContext<DrugAllergiesStore | null>(null);

export function useDrugAllergiesStore() {
    const store = useContext(DrugAllergiesContext);
    if (!store) {
        throw new Error("DrugAllergiesStore not provided");
    }
    return store;
}
