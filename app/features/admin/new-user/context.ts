import { createContext, useContext } from "react";
import { NewUserStore } from "./store";

export const NewUserContext = createContext<NewUserStore | null>(null);

export const useNewUserStore = () => {
    const store = useContext(NewUserContext);
    if (!store) {
        throw new Error("useNewUserStore must be used within a NewUserContext.Provider");
    }
    return store;
};