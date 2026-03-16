import { z } from "zod";

export const PrescriptionSummarySchema = z.object({
    visitId: z.coerce.number(),
    visitNo: z.coerce.number(),
    visitDate: z.coerce.date(),
    medicationNames: z.array(z.string()),
});

export type PrescriptionSummary = z.infer<typeof PrescriptionSummarySchema>;
