import { makeObservable } from "mobx";
import { createContext, useContext } from "react";

//region Context and Hook
export const PatientOverviewContext = createContext<PatientOverviewStore | null>(null);
export const usePatientOverviewStore = () => {
    const store = useContext(PatientOverviewContext);
    if (!store) {
        throw new Error("usePatientOverviewStore must be used within a PatientOverviewContext.Provider");
    }
    return store;
};
//endregion

//region Store
export class PatientOverviewStore {
    constructor() {
        makeObservable(this, {
            // Add observable properties here
        });
    }
}
//endregion