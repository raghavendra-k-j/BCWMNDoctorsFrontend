import { z } from "zod";

export const DoctorProfileSetupStatusSchema = z.object({
    isCompleted: z.boolean(),
    isSkipped: z.boolean(),
});

export type DoctorProfileSetupStatus = z.infer<typeof DoctorProfileSetupStatusSchema>;