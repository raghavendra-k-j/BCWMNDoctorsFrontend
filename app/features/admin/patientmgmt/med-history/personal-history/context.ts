import { createContext, useContext } from "react";
import type { PersonalHistoryStore } from "./store";

export const PersonalHistoryContext = createContext<PersonalHistoryStore | null>(null);

export function usePersonalHistoryStore() {
    const store = useContext(PersonalHistoryContext);
    if (!store) {
        throw new Error("PersonalHistoryStore not provided");
    }
    return store;
}
