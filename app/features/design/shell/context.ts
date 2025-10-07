import { createContext, useContext } from "react";
import { DesignStore } from "./store";

export const DesignContext = createContext<DesignStore | null>(null);

export const useDesignStore = () => {
    const store = useContext(DesignContext);
    if (!store) {
        throw new Error("useDesignStore must be used within a DesignContext.Provider");
    }
    return store;
};