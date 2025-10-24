import { createContext, useContext } from "react";
import { SlotSelectStore } from "./store";

export const SlotSelectContext = createContext<SlotSelectStore | null>(null);

export const useSlotSelectStore = () => {
    const store = useContext(SlotSelectContext);
    if (!store) {
        throw new Error("useSlotSelectStore must be used within a SlotSelectContext.Provider");
    }
    return store;
};