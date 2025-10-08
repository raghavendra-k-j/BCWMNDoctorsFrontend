import { createContext, useContext } from "react";
import { UserDetailStore } from "./store";

export const UserDetailContext = createContext<UserDetailStore | null>(null);

export const useUserDetailStore = () => {
    const store = useContext(UserDetailContext);
    if (!store) {
        throw new Error("useUserDetailStore must be used within a UserDetailContext.Provider");
    }
    return store;
};