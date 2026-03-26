import { createContext, useContext } from "react";
import type { AccountSetupV2Store } from "./store";

export const AccountSetupV2Context = createContext<AccountSetupV2Store | null>(null);

export const useAccountSetupV2Store = () => {
    const context = useContext(AccountSetupV2Context);
    if (!context) {
        throw new Error("useAccountSetupV2Store must be used within an AccountSetupV2Context.Provider");
    }
    return context;
};
