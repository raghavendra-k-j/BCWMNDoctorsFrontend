import { createContext, useContext } from "react";
import type { CurrentMedicationsStore } from "./store";

export const CurrentMedicationsContext = createContext<CurrentMedicationsStore | null>(null);

export function useCurrentMedicationsStore() {
    const store = useContext(CurrentMedicationsContext);
    if (!store) {
        throw new Error("CurrentMedicationsStore not provided");
    }
    return store;
}
