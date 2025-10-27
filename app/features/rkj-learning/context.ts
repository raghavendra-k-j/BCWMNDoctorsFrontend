import { createContext, useContext } from "react";
import { RkjLearningStore } from "./store";

export const RkjLearningContext = createContext<RkjLearningStore | null>(null);

export const useRkjLearningStore = () => {
    const store = useContext(RkjLearningContext);
    if (!store) {
        throw new Error("useRkjLearningStore must be used within a RkjLearningContext.Provider");
    }
    return store;
};