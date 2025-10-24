import { createContext, useContext } from "react";
import { UserDetailsProfileStore } from "./store";

export const UserDetailsProfileContext = createContext<UserDetailsProfileStore | null>(null);

export const useUserDetailsProfileStore = () => {
    const store = useContext(UserDetailsProfileContext);
    if (!store) {
        throw new Error("useUserDetailsProfileStore must be used within a UserDetailsProfileContext.Provider");
    }
    return store;
};