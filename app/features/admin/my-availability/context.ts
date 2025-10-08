import { createContext, useContext } from "react";
import { MyAvailabilityStore } from "./store";

export const MyAvailabilityContext = createContext<MyAvailabilityStore | null>(null);

export const useMyAvailabilityStore = () => {
    const store = useContext(MyAvailabilityContext);
    if (!store) {
        throw new Error("useMyAvailabilityStore must be used within a MyAvailabilityContext.Provider");
    }
    return store;
};
