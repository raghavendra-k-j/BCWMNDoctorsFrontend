import { createContext, useContext } from "react";
import { AccountSetupStore } from "./store";

export const AccountSetupContext = createContext<AccountSetupStore | undefined>(undefined);
export const useAccountSetupContext = () => {
    const context = useContext(AccountSetupContext);
    if (!context) {
        throw new Error("useAccountSetupContext must be used within an AccountSetupContext.Provider");
    }
    return context;
};
