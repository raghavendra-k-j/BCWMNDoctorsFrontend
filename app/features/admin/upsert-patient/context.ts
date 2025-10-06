import { createContext, useContext } from "react";
import { UpsertPatientStore } from "./store";

export const UpsertPatientContext = createContext<UpsertPatientStore | null>(null);

export const useUpsertPatientStore = () => {
    const store = useContext(UpsertPatientContext);
    if (!store) {
        throw new Error("useUpsertPatientStore must be used within a UpsertPatientContext.Provider");
    }
    return store;
};