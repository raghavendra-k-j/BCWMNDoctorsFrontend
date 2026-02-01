import { makeObservable } from "mobx";
import { createContext, useContext } from "react";

//region Context and Hook
export const PatientProfileContext = createContext<PatientProfileStore | null>(null);
export const usePatientProfileStore = () => {
    const store = useContext(PatientProfileContext);
    if (!store) {
        throw new Error("usePatientProfileStore must be used within a PatientProfileContext.Provider");
    }
    return store;
};
//endregion

//region Store
export class PatientProfileStore {
    constructor() {
        makeObservable(this, {
            // Add observable properties here in future
        });
    }
}
//endregion
