import { createContext, useContext } from "react";
import type { PastHistoryStore } from "./store";

export const PastHistoryContext = createContext<PastHistoryStore | null>(null);

export function usePastHistoryStore() {
    const store = useContext(PastHistoryContext);
    if (!store) {
        throw new Error("PastHistoryStore not provided");
    }
    return store;
}
