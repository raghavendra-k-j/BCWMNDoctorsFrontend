import { createContext, useContext } from "react";
import type { ApptDetailsStore } from "./store";

export const ApptDetailsContext = createContext<ApptDetailsStore | null>(null);
export function useApptDetailsStore(): ApptDetailsStore {
    const store = useContext(ApptDetailsContext);
    if (!store) {
        throw new Error("useApptDetailsStore must be used within a ApptDetailsContext.Provider");
    }
    return store;
}