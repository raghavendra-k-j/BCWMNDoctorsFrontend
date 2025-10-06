import { createContext, useContext } from "react";
import { AppStore } from "./store";

export const AppContext = createContext<AppStore | null>(null);

export const useAppStore = () => {
    const store = useContext(AppContext);
    if (!store) {
        throw new Error("useAppStore must be used within a AppContext.Provider");
    }
    return store;
};