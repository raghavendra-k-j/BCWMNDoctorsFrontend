import { createContext, useContext } from "react";
import { VisitDetailsStore } from "./visit-details-store";

export const VisitDetailsContext = createContext<VisitDetailsStore | null>(null);

export const useVisitDetailsStore = () => {
    const store = useContext(VisitDetailsContext);
    if (!store) {
        throw new Error("useVisitDetailsStore must be used within a VisitDetailsContext.Provider");
    }
    return store;
};
