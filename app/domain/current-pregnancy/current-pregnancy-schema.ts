import { z } from "zod";

/**
 * Zod schema for pregnancy summary data
 */
export const PregnancySummarySchema = z.object({
    lmpDate: z.string(),
    eddDate: z.string(),
    scanEDD: z.string(),
});

export type PregnancySummary = z.infer<typeof PregnancySummarySchema>;
