import { createContext, useContext } from "react";
import { SessionStore } from "./store";

export const SessionContext = createContext<SessionStore | null>(null);

export const useSessionStore = () => {
    const store = useContext(SessionContext);
    if (!store) {
        throw new Error("useSessionStore must be used within a SessionContext.Provider");
    }
    return store;
};
