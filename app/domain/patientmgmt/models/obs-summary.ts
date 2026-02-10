import { z } from "zod";

export const ObstetricSummarySchema = z.object({
    gravida: z.number(),
    para: z.number(),
    living: z.number(),
    ectopic: z.number(),
    miscarriage: z.number(),
    abortion: z.number(),
});

export type ObstetricSummary = z.infer<typeof ObstetricSummarySchema>;
