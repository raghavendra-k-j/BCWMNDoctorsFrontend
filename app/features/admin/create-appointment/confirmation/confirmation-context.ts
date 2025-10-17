import { createContext, useContext } from "react";
import { ConfirmationStore } from "./confirmation-store";

export const ConfirmationContext = createContext<ConfirmationStore | null>(null);

export const useConfirmationStore = () => {
    const store = useContext(ConfirmationContext);
    if (!store) {
        throw new Error("useConfirmationStore must be used within a ConfirmationContext.Provider");
    }
    return store;
};