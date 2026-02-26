import { z } from "zod";

export const MedicineIntakeTimingSchema = z.object({
    value: z.string(),
    label: z.string(),
});

export type MedicineIntakeTiming = z.infer<typeof MedicineIntakeTimingSchema>;
