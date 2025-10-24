import { createContext, useContext } from "react";
import { DoctorsListPageStore } from "./store";

export const DoctorsListPageContext = createContext<DoctorsListPageStore | null>(null);

export function useDoctorsListPageStore() {
    const store = useContext(DoctorsListPageContext);
    if(!store) {
        throw new Error("useDoctorsListPageStore must be used within a DoctorsListPageContext.Provider");
    }
    return store;
}