import { createContext, useContext } from "react";
import type { SurgicalHistoryStore } from "./store";

export const SurgicalHistoryContext = createContext<SurgicalHistoryStore | null>(null);

export function useSurgicalHistoryStore() {
    const store = useContext(SurgicalHistoryContext);
    if (!store) {
        throw new Error("SurgicalHistoryStore not provided");
    }
    return store;
}
