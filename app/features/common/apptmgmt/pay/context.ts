import { createContext, useContext } from "react";
import type { ApptPayStore } from "./store";

export const ApptPayContext = createContext<ApptPayStore | null>(null);

export const useApptPayStore = () => {
    const context = useContext(ApptPayContext);
    if (!context) {
        throw new Error("useApptPayStore must be used within ApptPayContext.Provider");
    }
    return context;
};
