import { z } from "zod";

//#region Upsert Models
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
    patientId: z.coerce.string(),
    visitCategory: z.string(),
    pregnancyEpisodeId: z.coerce.string().nullable(),
    visitId: z.coerce.string().nullable(),
    category: z.string(),
    items: z.array(PatientMedHistoryUpsertItemSchema),
});
export type PatientMedHistoryUpsertReq = z.infer<typeof PatientMedHistoryUpsertReqSchema>;
//#endregion