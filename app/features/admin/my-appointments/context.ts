import { createContext, useContext } from "react";
import { MyAppointmentsStore } from "./store";

export const MyAppointmentsContext = createContext<MyAppointmentsStore | null>(null);

export const useMyAppointmentsStore = () => {
    const store = useContext(MyAppointmentsContext);
    if (!store) {
        throw new Error("useMyAppointmentsStore must be used within a MyAppointmentsContext.Provider");
    }
    return store;
};