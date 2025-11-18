import { makeObservable } from "mobx";
import { createContext, useContext } from "react";


export const StaffCalendarContext = createContext<StaffCalendarStore | null>(null);
export const useStaffCalendarStore = () => {
    const store = useContext(StaffCalendarContext);
    if (!store) {
        throw new Error("useStaffCalendarStore must be used within a StaffCalendarContext.Provider");
    }
    return store;
};


export class StaffCalendarStore {
    constructor() {
        makeObservable(this, {
            // Add observable properties here
        });
    }
}