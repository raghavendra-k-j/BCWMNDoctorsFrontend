import { z } from "zod";

// Obstetric Summary Create Request Schema
export const ObstetricSummaryCreateReqSchema = z.object({
    pageNumber: z.number().default(0),
    pageSize: z.number().default(10),
    patientId: z.string(),
    gravida: z.number(),
    para: z.number(),
    totalTermBirths: z.number(),
    totalPretermBirths: z.number(),
    totalAbortions: z.number(),
    totalLivingChildren: z.number(),
    totalMiscarriages: z.number(),
    ectopic: z.number()
});

export type ObstetricSummaryCreateReq = z.infer<
    typeof ObstetricSummaryCreateReqSchema>;
