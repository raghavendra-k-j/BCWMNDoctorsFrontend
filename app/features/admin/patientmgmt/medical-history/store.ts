import type { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { makeObservable } from "mobx";
import { createContext, useContext } from "react";

//#region Context and Hooks
export const MedicalHistoryContext = createContext<MedicalHistoryStore | null>(null);
export function useMedicalHistoryStore() {
    const context = useContext(MedicalHistoryContext);
    if (!context) {
        throw new Error("useMedicalHistoryStore must be used within a MedicalHistoryContext.Provider");
    }
    return context;
}
//#endregion

//#region Store
export class MedicalHistoryStore {
    readonly patientId: string;
    readonly visitType: VisitInternalCategory;

    constructor({ patientId, visitType }: { patientId: string; visitType: VisitInternalCategory }) {
        this.patientId = patientId;
        this.visitType = visitType;
        makeObservable(this, {});
    }

    mount() {
        
    }

    unmount() {
        // Cleanup if needed
    }
}
//#endregion