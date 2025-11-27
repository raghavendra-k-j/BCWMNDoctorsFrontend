import { createContext, useContext } from "react";
import { PreSessionStore } from "./pre-session-store";

export const PreSessionContext = createContext<PreSessionStore | null>(null);

export const usePreSessionStore = () => {
    const context = useContext(PreSessionContext);
    if (!context) {
        throw new Error("usePreSessionStore must be used within a PreSessionProvider");
    }
    return context;
};
