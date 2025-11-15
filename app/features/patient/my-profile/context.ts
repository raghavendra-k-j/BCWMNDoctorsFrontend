import { createContext, useContext } from "react";
import { MyProfileStore } from "./store";

export const MyProfileContext = createContext<MyProfileStore | null>(null);

export const useMyProfileStore = () => {
    const store = useContext(MyProfileContext);
    if (!store) {
        throw new Error("useMyProfileStore must be used within a MyProfileContext.Provider");
    }
    return store;
};