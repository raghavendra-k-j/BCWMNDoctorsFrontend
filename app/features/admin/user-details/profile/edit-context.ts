import { createContext, useContext } from "react";
import type { EditUserProfileStore } from "./edit-store";

export const EditUserProfileContext = createContext<EditUserProfileStore | null>(null);

export const useEditUserProfileStore = () => {
    const store = useContext(EditUserProfileContext);
    if (!store) {
        throw new Error("useEditUserProfileStore must be used within a EditUserProfileContext.Provider");
    }
    return store;
};