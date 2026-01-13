import { createContext, useContext } from "react";
import type { OverviewStore } from "./store";

export const OverviewContext = createContext<OverviewStore | null>(null);

export const useOverviewStore = () => {
    const context = useContext(OverviewContext);
    if (!context) {
        throw new Error("useOverviewStore must be used within OverviewContext.Provider");
    }
    return context;
};