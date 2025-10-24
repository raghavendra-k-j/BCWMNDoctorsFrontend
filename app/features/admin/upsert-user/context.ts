import { createContext, useContext } from "react";
import { UpsertUserStore } from "./store";

export const UpsertUserContext = createContext<UpsertUserStore | null>(null);

export const useUpsertUserStore = () => {
    const store = useContext(UpsertUserContext);
    if (!store) {
        throw new Error("useUpsertUserStore must be used within a UpsertUserContext.Provider");
    }
    return store;
};