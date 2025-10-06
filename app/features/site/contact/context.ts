import { createContext, useContext } from "react";
import { SiteContactStore } from "./store";

export const SiteContactContext = createContext<SiteContactStore | null>(null);

export const useSiteContactStore = () => {
    const store = useContext(SiteContactContext);
    if (!store) {
        throw new Error("useSiteContactStore must be used within a SiteContactContext.Provider");
    }
    return store;
};