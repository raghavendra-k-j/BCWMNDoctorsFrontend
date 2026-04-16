import { createContext, useContext } from "react";
import type { DataState } from "@/ui/utils/data-state";
import type { PatientDetails } from "@/domain/patientmgmt/models/patient-details";
import type { ObstetricSummary } from "@/domain/patientmgmt/models/obs-summary";
import type { TFunction } from "i18next";

import { ProfileViewMode } from "./types";

// Define a loose interface for the store to avoid tight coupling with specific implementations
// while ensuring type safety for consumers.
export interface IPatientDetailsStore {
    patientDetails: PatientDetails;
    patientId: string;
    initDataState: DataState<any>;
    canEdit: boolean;
    canView: boolean;
    profileViewMode: ProfileViewMode;
    t: TFunction;
    hasActivePregnancy: boolean;
    enterEditMode: () => void;
    enterViewMode: () => void;
    updatePatientDetails: (details: PatientDetails) => void;
    updateCurrentPregnancy: (pregnancy: any) => void;
    getObstetricSummary: () => ObstetricSummary | null;
    getDrugAllergiesSummary: () => string[] | null;
    refreshDrugAllergiesSummary: () => Promise<void>;
    getRisksSummary: () => string[] | null;
}

export const PatientDetailsContext = createContext<IPatientDetailsStore | null>(null);

export const usePatientDetailsStore = () => {
    const store = useContext(PatientDetailsContext);
    if (!store) {
        throw new Error("usePatientDetailsStore must be used within a PatientDetailsContext.Provider");
    }
    return store;
};


export const useOptPatientDetailsStore = () => {
    const store = useContext(PatientDetailsContext);
    return store;
}