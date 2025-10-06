import { createContext, useContext } from "react";
import { SiteStore } from "./store";

export const SiteContext = createContext<SiteStore | null>(null);

export const useSiteStore = () => {
    const store = useContext(SiteContext);
    if (!store) {
        throw new Error("useSiteStore must be used within a SiteContext.Provider");
    }
    return store;
};

