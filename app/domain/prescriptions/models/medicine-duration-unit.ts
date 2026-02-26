
import { z } from "zod";

export const MedicineDurationUnitOptionsSchema = z.object({
    value: z.string(),
    label: z.string(),
});

export type MedicineDurationUnitOptions = z.infer<typeof MedicineDurationUnitOptionsSchema>;