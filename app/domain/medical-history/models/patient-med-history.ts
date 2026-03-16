import { z } from "zod";

//#region Visit Summary Query Models
export const VisitCategoryMedHistorySummarySchema = z.object({
    visitHeaderId: z.coerce.string(),
    visitNo: z.coerce.number(),
    visitDate: z.coerce.date(),
    medHistoryNames: z.array(z.coerce.string()).default([]),
    risksCount: z.coerce.number(),
});
export type VisitCategoryMedHistorySummary = z.infer<typeof VisitCategoryMedHistorySummarySchema>;
//#endregion


//#region Patient Med History
export const PatientMedHistoryItemSchema = z.object({
    patientMedHistoryId: z.coerce.string().nullable(),
    medHistoryMasterId: z.coerce.string(),
    textValue: z.string().nullable(),
    selectedOptionIds: z.array(z.coerce.string()).nullable(),
    since: z.string().nullable(),
    notes: z.string().nullable(),
    isRisk: z.boolean().nullable(),
    planOfManagement: z.string().nullable(),
    createdAt: z.coerce.date().nullable(),
});

export type PatientMedHistoryItem = z.infer<typeof PatientMedHistoryItemSchema>;

export const PatientMedHistoryResSchema = z.object({
    items: z.array(PatientMedHistoryItemSchema),
    comments: z.string().nullable(),
});

export type PatientMedHistoryRes = z.infer<typeof PatientMedHistoryResSchema>;
//#endregion


//#region Query Patient Med History
export const QueryPatientMedHistoryReqSchema = z.object({
    patientId: z.coerce.string(),
    visitCategory: z.string().nullable(),
    pregnancyEpisodeId: z.coerce.string().nullable(),
    visitId: z.coerce.string().nullable(),
    category: z.string(),
});
export type QueryPatientMedHistoryReq = z.infer<typeof QueryPatientMedHistoryReqSchema>;
//#endregion