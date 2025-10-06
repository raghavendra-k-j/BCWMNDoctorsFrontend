import { createContext, useContext } from "react";
import { SiteServicesStore } from "./store";

export const SiteServicesContext = createContext<SiteServicesStore | null>(null);

export const useSiteServicesStore = () => {
    const store = useContext(SiteServicesContext);
    if (!store) {
        throw new Error("useSiteServicesStore must be used within a SiteServicesContext.Provider");
    }
    return store;
};