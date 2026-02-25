import { z } from "zod";

export const PatientMedHistoryUpsertItemSchema = z.object({
    patientMedHistoryId: z.coerce.string().nullable(),
    medHistoryMasterId: z.coerce.string(),
    textValue: z.string().nullable(),
    selectedOptionIds: z.array(z.coerce.string()).nullable(),
    since: z.string().nullable(),
    notes: z.string().nullable(),
    isRisk: z.boolean().nullable(),
    planOfManagement: z.string().nullable(),
});

export type PatientMedHistoryUpsertItem = z.infer<typeof PatientMedHistoryUpsertItemSchema>;

export const PatientMedHistoryUpsertReqSchema = z.object({
    facilityId: z.coerce.string(),
    patientId: z.coerce.string(),
    visitCategory: z.string(),
    pregnancyEpisodeId: z.coerce.string().nullable(),
    visitId: z.coerce.string().nullable(),
    category: z.string(),
    items: z.array(PatientMedHistoryUpsertItemSchema),
});

export type PatientMedHistoryUpsertReq = z.infer<typeof PatientMedHistoryUpsertReqSchema>;


export const PatientMedHistorySummaryListReqSchema = z.object({
    patientId: z.coerce.string(),
    category: z.string(),
});

export type PatientMedHistorySummaryListReq = z.infer<typeof PatientMedHistorySummaryListReqSchema>;


export const PatientMedHistorySummaryListSchema = z.object({
    visitId: z.coerce.number(),
    visitNo: z.coerce.number(),
    visitDate: z.coerce.string(),
    medHistoryNames: z.array(z.coerce.string()).nullable(),
    risksCount: z.coerce.number(),
});

export type PatientMedHistorySummaryList = z.infer<typeof PatientMedHistorySummaryListSchema>;



export const PatientMedHistoryItemSchema = z.object({
    patientMedHistoryId: z.coerce.string().nullable(),
    medHistoryMasterId: z.coerce.string(),
    textValue: z.string().nullable(),
    selectedOptionIds: z.array(z.coerce.string()).nullable(),
    since: z.string().nullable(),
    notes: z.string().nullable(),
    isRisk: z.boolean().nullable(),
    planOfManagement: z.string().nullable(),
    createdAt: z.date().nullable(),
});

export type PatientMedHistoryItem = z.infer<typeof PatientMedHistoryItemSchema>;

export const PatientMedHistoryResSchema = z.object({
    items: z.array(PatientMedHistoryItemSchema),
    comments: z.string().nullable(),
});

export type PatientMedHistoryRes = z.infer<typeof PatientMedHistoryResSchema>;

export const QueryPatientMedHistoryReqSchema = z.object({
    patientId: z.coerce.string(),
    visitCategory: z.string().nullable(),
    pregnancyEpisodeId: z.coerce.string().nullable(),
    visitId: z.coerce.string().nullable(),
    category: z.string(),
});

export type QueryPatientMedHistoryReq = z.infer<typeof QueryPatientMedHistoryReqSchema>;