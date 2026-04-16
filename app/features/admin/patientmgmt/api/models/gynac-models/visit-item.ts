import { z } from "zod";

export const VisitItemSchema = z.object({
    visitId: z.number(),
    visitDate: z.string(),
    visitType: z.string().nullish(),
    consultationMode: z.string().nullish(),
    complaints: z.string().nullish(),
    weight: z.number().nullish(),
    bpSystolic: z.number().nullish(),
    bpDiastolic: z.number().nullish(),
    seenBy: z.string().nullish(),
    followUpDate: z.string().nullish(),
    presentComplaints: z.string().nullish(),
    allowedCount: z.number().nullish(),
    visitCategory: z.string().nullish(),
    labs: z.array(z.string()).nullish(),
    scans: z.array(z.string()).nullish(),
    visitTime: z.string().nullish()
});
export type VisitItem = z.infer<typeof VisitItemSchema>;
