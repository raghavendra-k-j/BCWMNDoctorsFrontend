import { createContext, useContext } from "react";
import type { CalenderViewStore } from "./calender-view-store";

export const CalenderViewContext = createContext<CalenderViewStore | null>(null);

export const useCalenderViewStore = (): CalenderViewStore => {
    const store = useContext(CalenderViewContext);
    if (!store) {
        throw new Error("useCalenderViewStore must be used within a CalenderViewProvider");
    }
    return store;
};