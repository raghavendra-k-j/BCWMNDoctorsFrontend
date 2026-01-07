import { createContext, useContext } from "react";
import type { ForgotPassStore } from "./store";

/**
 * Context for ForgotPassStore
 */
export const ForgotPassContext = createContext<ForgotPassStore | null>(null);

/**
 * Hook to access ForgotPassStore from context
 * @throws Error if used outside of ForgotPassContext.Provider
 */
export function useForgotPassStore(): ForgotPassStore {
    const store = useContext(ForgotPassContext);
    if (!store) {
        throw new Error("useForgotPassStore must be used within ForgotPassContext.Provider");
    }
    return store;
}
