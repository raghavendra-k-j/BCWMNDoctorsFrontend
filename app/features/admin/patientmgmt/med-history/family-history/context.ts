import { createContext, useContext } from "react";
import type { FamilyHistoryStore } from "./store";

export const FamilyHistoryContext = createContext<FamilyHistoryStore | null>(null);

export function useFamilyHistoryStore() {
    const store = useContext(FamilyHistoryContext);
    if (!store) {
        throw new Error("FamilyHistoryStore not provided");
    }
    return store;
}
