import { createContext, useContext } from "react";
import type { PrescriptionReq } from "../../../api/index/gynac-model-schema";

export type MedicalHistoryDataPayload = {
    medicalHistoryDataId: number;
    facilityId: number;
    branchId: number;
    patientId: string;
    visitId: number;
    visitType: string;
    pregnancyNo: number;
    medicalHistoryMasterId: number;
    category: string;
    name: string;
    meddSelectedOption: string;
    meddIsRisk: boolean;
    meddSince?: string;
    meddNotes?: string;
    meddPlanOfManagement?: string;
};

export type GynacMedicalHistorySaveContextType = {
    savePastHistory: (data: MedicalHistoryDataPayload[]) => void;
    saveCurrentMedications: (data: PrescriptionReq[]) => void;
    patientId: string;
    visitId: number;
};

export const GynacMedicalHistorySaveContext = createContext<GynacMedicalHistorySaveContextType | null>(null);

export const useGynacMedicalHistorySave = () => {
    const context = useContext(GynacMedicalHistorySaveContext);
    return context;
    // Can be null if not in GYNAE context
};
