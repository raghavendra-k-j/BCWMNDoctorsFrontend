import { createContext, useContext } from "react";
import { SettingsStore } from "./store";

export const SettingsContext = createContext<SettingsStore | null>(null);

export const useSettingsStore = () => {
    const store = useContext(SettingsContext);
    if (!store) {
        throw new Error("useSettingsStore must be used within a SettingsContext.Provider");
    }
    return store;
};