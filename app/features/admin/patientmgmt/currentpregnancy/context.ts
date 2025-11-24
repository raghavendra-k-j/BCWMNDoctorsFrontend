
import { createContext, useContext } from "react";
import type { CurrentPregnancyStore } from "./store";

export const CurrentPregnancyContext = createContext<CurrentPregnancyStore | null>(null);

export const useCurrentPregnancyStore = () => {
    const context = useContext(CurrentPregnancyContext);
    if (!context) {
        throw new Error("useCurrentPregnancyStore must be used within a CurrentPregnancyProvider");
    }
    return context;
};