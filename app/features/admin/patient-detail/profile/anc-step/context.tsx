import { createContext, useContext } from "react";
import { VisitListStore } from "./store";

export const VisitListContext = createContext<VisitListStore | null>(null);

export const useVisitListStore = () => {
    const store = useContext(VisitListContext);
    if (!store) {
        throw new Error("useVisitListStore must be used within a VisitListContext.Provider");
    }
    return store;
};