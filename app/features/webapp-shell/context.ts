import { createContext, useContext } from "react";
import { WebAppStore } from "./store";

export const WebAppContext = createContext<WebAppStore | null>(null);

export const useWebAppStore = () => {
    const store = useContext(WebAppContext);
    if (!store) {
        throw new Error("useWebAppStore must be used within a WebAppContext.Provider");
    }
    return store;
};
