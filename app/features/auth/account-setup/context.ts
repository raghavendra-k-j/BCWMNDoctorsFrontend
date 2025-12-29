import { createContext, useContext } from "react";
import { AccountSetupStore } from "./store";

export const AccountSetupContext = createContext<AccountSetupStore | null>(null);
export const useAccountSetupStore = () => {
    const context = useContext(AccountSetupContext);
    if (!context) {
        throw new Error("useAccountSetupStore must be used within an AccountSetupContext.Provider");
    }
    return context;
};