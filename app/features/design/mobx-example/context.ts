import { createContext, useContext } from "react";
import { MobXExampleStore } from "./store";

export const MobXExampleContext = createContext<MobXExampleStore | null>(null);

export const useMobXExampleStore = () => {
    const store = useContext(MobXExampleContext);
    if (!store) {
        throw new Error("useMobXExampleStore must be used within a MobXExampleContext.Provider");
    }
    return store;
};