import { z } from "zod";
import { VisitInternalCategorySchema } from "./visit-internal-category";

export const ApptVisitInfoSchema = z.object({
    apptVisitId: z.coerce.string(),
    apptId: z.coerce.string(),
    visitInternalCategory: VisitInternalCategorySchema,
    visitId: z.coerce.string(),
    complaints: z.string().nullable(),
    createdAt: z.coerce.date(),
});

export type ApptVisitInfo = z.infer<typeof ApptVisitInfoSchema>;
