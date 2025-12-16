import { createContext, useContext } from "react";
import type { ApptPaymentStore } from "./store";

export const ApptPaymentContext = createContext<ApptPaymentStore | null>(null);

export const useApptPaymentStore = () => {
    const store = useContext(ApptPaymentContext);
    if (!store) {
        throw new Error("useApptPaymentStore must be used within an ApptPaymentContext.Provider");
    }
    return store;
};
