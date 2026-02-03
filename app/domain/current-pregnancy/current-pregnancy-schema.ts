import { z } from "zod";

/**
 * Zod schema for pregnancy summary data
 */
export const PregnancySummarySchema = z.object({
    lmpDate: z.string().nullable().optional(),
    eddDate: z.string().nullable().optional(),
    scanEDD: z.string().nullable().optional(),
});

export type PregnancySummary = z.infer<typeof PregnancySummarySchema>;
