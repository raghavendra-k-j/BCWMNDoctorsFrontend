import { createContext, useContext } from "react";
import type { ApptPaymentStore } from "./store";

//#region Context
/**
 * React Context for the Appointment Payment Store.
 */
export const ApptPaymentContext = createContext<ApptPaymentStore | null>(null);

/**
 * Hook to access the Appointment Payment Store.
 * Throws an error if used outside of ApptPaymentContext.Provider.
 */
export const useApptPaymentStore = () => {
    const store = useContext(ApptPaymentContext);
    if (!store) {
        throw new Error("useApptPaymentStore must be used within an ApptPaymentContext.Provider");
    }
    return store;
};
//#endregion
