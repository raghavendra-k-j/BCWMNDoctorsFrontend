import { z } from "zod";

// Obstetric Summary Create Request Schema
export const ObstetricSummaryCreateReqSchema = z.object({
    pageNumber: z.number().default(0),
    pageSize: z.number().default(10),
    patientId: z.string(),
    gravida: z.number().nullable(),
    para: z.number().nullable(),
    totalTermBirths: z.number().nullable(),
    totalPretermBirths: z.number().nullable(),
    totalAbortions: z.number().nullable(),
    totalLivingChildren: z.number().nullable(),
    totalMiscarriages: z.number().nullable(),
    ectopic: z.number().nullable()
});

export type ObstetricSummaryCreateReq = z.infer<
    typeof ObstetricSummaryCreateReqSchema>;
