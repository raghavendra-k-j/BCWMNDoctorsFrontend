
import { makeObservable } from "mobx";
import { createContext, useContext } from "react";

export const AppointmentListContext = createContext<AppointmentListStore | null>(null);

export const useAppointmentListStore = () => {
    const context = useContext(AppointmentListContext);
    if (!context) {
        throw new Error("useAppointmentListStore must be used within AppointmentListContext.Provider");
    }
    return context;
}

export class AppointmentListStore {
    
    constructor() {
        makeObservable(this, {
            
        });
    }

    mount() {

    }

    unmount() {

    }
}
