import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { z } from "zod";
import { MedicalHistoryCategory } from "./med-history-category";
import { MedicalHistoryOptionsSchema } from "./medical-history-master";

export const PatientMedicalHistorySaveReqSchema = z.object({
    medicalHistoryDataId: z.coerce.string().nullable(),
    patientId: z.string(),
    visitType: z.string(),
    visitId: z.coerce.string(),
    medicalHistoryMasterId: z.coerce.string(),
    category: z.string(),
    name: z.string(),
    meddSelectedOption: z.string(),
    meddSince: z.string(),
    meddIsRisk: z.boolean(),
    meddNotes: z.string(),
    meddPlanOfManagement: z.string()
});

export type PatientMedicalHistorySaveReq = z.infer<typeof PatientMedicalHistorySaveReqSchema>;

export const PatientMedicalHistorySchema = z.object({
    medicalHistoryDataId: z.coerce.string(),
    patientId: z.string(),
    visitType: z.string().transform((val) => VisitInternalCategory.requireFromValue(val)),
    medicalHistoryMasterId: z.coerce.string(),
    category: z.string().transform((val) => MedicalHistoryCategory.requireFromValue(val)),
    name: z.string(),
    meddSelectedOption: MedicalHistoryOptionsSchema,
    meddSince: z.string().nullable(),
    meddIsRisk: z.boolean().nullable(),
    meddNotes: z.string().nullable(),
    meddPlanOfManagement: z.string().nullable()
});

export type PatientMedicalHistory = z.infer<typeof PatientMedicalHistorySchema>;