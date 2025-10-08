import { createContext, useContext } from "react";
import { AvailabilityMgmtStore } from "./store";

export const AvailabilityMgmtContext = createContext<AvailabilityMgmtStore | null>(null);

export const useAvailabilityMgmtStore = () => {
    const store = useContext(AvailabilityMgmtContext);
    if (!store) {
        throw new Error("useAvailabilityMgmtStore must be used within an AvailabilityMgmtContext.Provider");
    }
    return store;
};
