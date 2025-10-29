import { createContext, useContext } from "react";
import { WebpageStore } from "./store";

export const WebpageContext = createContext<WebpageStore | null>(null);

export const useWebpageStore = () => {
    const store = useContext(WebpageContext);
    if (!store) {
        throw new Error("useWebpageStore must be used within a WebpageContext.Provider");
    }
    return store;
};