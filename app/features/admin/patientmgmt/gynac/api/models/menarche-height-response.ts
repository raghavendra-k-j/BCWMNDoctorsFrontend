import { z } from "zod";

/**
 * Schema for Menarche and Height response from backend
 * Based on the endpoint: /dev/api/patient/gynaecologicalvisit/menarche-height/{patientId}/{visitId}
 */
export const MenarcheHeightResponseSchema = z.object({
    patientId: z.string(),
    visitId: z.number(),
    menarche: z.number().nullable(),
    height: z.number().nullable(),
    menopauseYear: z.union([z.string(), z.number()]).transform(v => v.toString()).optional().nullable(),
});

export type MenarcheHeightResponse = z.infer<typeof MenarcheHeightResponseSchema>;
