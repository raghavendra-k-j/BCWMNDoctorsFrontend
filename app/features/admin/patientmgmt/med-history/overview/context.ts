import { createContext, useContext } from "react";
import type { MedHistoryOverviewStore } from "./store";

export const MedHistoryOverviewContext = createContext<MedHistoryOverviewStore | null>(null);

export function useMedHistoryOverviewStore() {
    const store = useContext(MedHistoryOverviewContext);
    if (!store) {
        throw new Error("MedHistoryOverviewStore not provided");
    }
    return store;
}
