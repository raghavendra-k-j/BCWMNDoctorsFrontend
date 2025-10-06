import { createContext, useContext } from "react";
import { SiteHomeStore } from "./store";

export const SiteHomeContext = createContext<SiteHomeStore | null>(null);

export const useSiteHomeStore = () => {
    const store = useContext(SiteHomeContext);
    if (!store) {
        throw new Error("useSiteHomeStore must be used within a SiteHomeContext.Provider");
    }
    return store;
};