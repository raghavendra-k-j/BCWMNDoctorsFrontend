import { createContext, useContext } from "react";
import { ProfileStore } from "./store";

export const ProfileContext = createContext<ProfileStore | null>(null);

export const useProfileStore = () => {
    const store = useContext(ProfileContext);
    if (!store) {
        throw new Error("useProfileStore must be used within a ProfileContext.Provider");
    }
    return store;
};