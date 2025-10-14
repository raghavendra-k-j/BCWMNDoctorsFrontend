import { createContext, useContext } from "react";
import { UserAvailabilityStore } from "./store";

export const UserAvailabilityContext = createContext<UserAvailabilityStore | null>(null);

export const useUserAvailabilityStore = () => {
    const store = useContext(UserAvailabilityContext);
    if (!store) {
        throw new Error("useUserAvailabilityStore must be used within a UserAvailabilityContext.Provider");
    }
    return store;
};