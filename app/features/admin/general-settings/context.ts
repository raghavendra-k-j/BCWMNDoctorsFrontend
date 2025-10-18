import { createContext, useContext } from "react";
import { GeneralSettingsStore } from "./store";

export const GeneralSettingsContext = createContext<GeneralSettingsStore | null>(null);

export const useGeneralSettingsStore = () => {
    const store = useContext(GeneralSettingsContext);
    if (!store) {
        throw new Error("useGeneralSettingsStore must be used within a GeneralSettingsContext.Provider");
    }
    return store;
};