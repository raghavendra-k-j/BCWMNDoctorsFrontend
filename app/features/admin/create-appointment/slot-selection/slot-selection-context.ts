import { createContext, useContext } from "react";
import { SlotSelectionStore } from "./slot-selection-store";

export const SlotSelectionContext = createContext<SlotSelectionStore | null>(null);

export const useSlotSelectionStore = () => {
    const store = useContext(SlotSelectionContext);
    if (!store) {
        throw new Error("useSlotSelectionStore must be used within a SlotSelectionContext.Provider");
    }
    return store;
};
