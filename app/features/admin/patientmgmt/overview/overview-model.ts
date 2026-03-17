import { z } from "zod";

export const MedicalHistoryItemSchema = z.object({
    patientMedHistoryId: z.number(),
    medHistoryMasterId: z.number(),
    patientId: z.string(),
    name: z.string(),
    planOfManagement: z.string(),
    isRisk: z.boolean(),
    since: z.string(),
    selectedOptions: z.string(),
});

export type MedicalHistoryItem = z.infer<typeof MedicalHistoryItemSchema>;

export const ObstetricHistoryItemSchema = z.object({
    risk: z.string(),
    planOfManagement: z.string(),
    hasRisk: z.boolean(),
});

export type ObstetricHistoryItem = z.infer<typeof ObstetricHistoryItemSchema>;

export const VisitHistoryItemSchema = z.object({
    visitId: z.number(),
    visitCategory: z.string(),
    visitType: z.string(),
    visitDate: z.string(),
    risks: z.string(),
    planOfManagement: z.string(),
});

export type VisitHistoryItem = z.infer<typeof VisitHistoryItemSchema>;

export const PatientOverviewResponseSchema = z.object({
    patientId: z.string(),
    ageAnc: z.number().nullish(),
    ageGynae: z.number().nullish(),
    rhFactor: z.string().nullish(),
    medHisMap: z.record(z.string(), z.array(MedicalHistoryItemSchema)),
    obstetricHistory: z.array(ObstetricHistoryItemSchema),
    visitHistory: z.array(VisitHistoryItemSchema),


    //  patientId: z.string().nullish(),
    // ageAnc: z.number().nullish(),
    // ageGynae: z.number().nullish(),
    // rhFactor: z.string().nullish(),
    // medHisMap: z.record(z.string(), z.array(MedicalHistoryItemSchema).nullish()).nullish(),
    // obstetricHistory: z.array(ObstetricHistoryItemSchema).nullish(),
    // visitHistory: z.array(VisitHistoryItemSchema).nullish(),
});

export type PatientOverviewResponse = z.infer<typeof PatientOverviewResponseSchema>;
