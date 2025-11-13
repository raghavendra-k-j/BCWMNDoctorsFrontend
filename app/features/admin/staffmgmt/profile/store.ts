import { makeObservable } from "mobx";
import { createContext, useContext } from "react";

//region Context and Hook
export const StaffProfileContext = createContext<StaffProfileStore | null>(null);
export const useStaffProfileStore = () => {
    const store = useContext(StaffProfileContext);
    if (!store) {
        throw new Error("useStaffProfileStore must be used within a StaffProfileContext.Provider");
    }
    return store;
};
//endregion

//region Store
export class StaffProfileStore {
    constructor() {
        makeObservable(this, {
            // Add observable properties here
        });
    }
}
//endregion