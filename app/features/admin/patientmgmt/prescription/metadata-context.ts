// Code Review: COMPLETED
import type { TFunction } from "i18next";
import { createContext, useContext } from "react";

//#region Context and Hook
// Code Review: COMPLETED
export const PrescriptionMetaDataContext = createContext<PrescriptionMetaDataStore | null>(null);

export const usePrescriptionMetaData = () => {
    const store = useContext(PrescriptionMetaDataContext);
    if (!store) {
        throw new Error("usePrescriptionMetaData must be used within PrescriptionMetaDataContext.Provider");
    }
    return store;
};
//#endregion

//#region Store
// Code Review: COMPLETED
export class PrescriptionMetaDataStore {
    readonly t: TFunction;

    constructor(t: TFunction) {
        this.t = t;
    }
}
//#endregion
