import { createContext, useContext } from "react";
import { UsersStore } from "./store";

export const UsersContext = createContext<UsersStore | null>(null);

export const useUsersStore = () => {
    const store = useContext(UsersContext);
    if (!store) {
        throw new Error("useUsersStore must be used within a UsersContext.Provider");
    }
    return store;
};