import { createContext, useContext } from "react";
import { PaymentStore } from "./store";

export const PaymentContext = createContext<PaymentStore | null>(null);

export const usePaymentStore = () => {
    const store = useContext(PaymentContext);
    if (!store) {
        throw new Error("usePaymentStore must be used within a PaymentContext.Provider");
    }
    return store;
};
