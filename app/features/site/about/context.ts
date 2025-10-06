import { createContext, useContext } from "react";
import { SiteAboutStore } from "./store";

export const SiteAboutContext = createContext<SiteAboutStore | null>(null);

export const useSiteAboutStore = () => {
    const store = useContext(SiteAboutContext);
    if (!store) {
        throw new Error("useSiteAboutStore must be used within a SiteAboutContext.Provider");
    }
    return store;
};