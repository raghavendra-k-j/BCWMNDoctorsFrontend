import { createContext, useContext } from "react";
import type { FamilyHistoryStore } from "./store";

export const FamilyHistoryContext = createContext<FamilyHistoryStore | null>(null);

export const useFamilyHistoryStore = () => {
    const context = useContext(FamilyHistoryContext);
    if (!context) {
        throw new Error("useFamilyHistoryStore must be used within FamilyHistoryContext.Provider");
    }
    return context;
};