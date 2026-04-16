import { z } from "zod";

export const DoctorProfileSetupStatusSchema = z.object({
    isCompleted: z.boolean(),
    isSkipped: z.boolean(),
    skippedAt: z.string().nullable().transform((val) => val ? new Date(val) : null),
});

export type DoctorProfileSetupStatus = z.infer<typeof DoctorProfileSetupStatusSchema>;
