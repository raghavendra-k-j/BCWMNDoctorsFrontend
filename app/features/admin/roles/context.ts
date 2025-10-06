import { createContext, useContext } from "react";
import { RolesStore } from "./store";

export const RolesContext = createContext<RolesStore | null>(null);

export const useRolesStore = () => {
    const store = useContext(RolesContext);
    if (!store) {
        throw new Error("useRolesStore must be used within a RolesContext.Provider");
    }
    return store;
};