import { createContext, useContext } from "react";
import { ObstetricHistoryStore } from "./store";

export const ObstetricHistoryContext = createContext<ObstetricHistoryStore | null>(null);

export const useObstetricHistoryStore = () => {
    const store = useContext(ObstetricHistoryContext);
    if (!store) {
        throw new Error("useObstetricHistoryStore must be used within an ObstetricHistoryContext.Provider");
    }
    return store;
};