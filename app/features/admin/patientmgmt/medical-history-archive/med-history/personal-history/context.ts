import { createContext, useContext } from "react";
import type { PersonalHistoryStore } from "./store";

export const PersonalHistoryContext = createContext<PersonalHistoryStore | null>(null);

export const usePersonalHistoryStore = () => {
    const context = useContext(PersonalHistoryContext);
    if (!context) {
        throw new Error("usePersonalHistoryStore must be used within PersonalHistoryContext.Provider");
    }
    return context;
};