import { z } from "zod";

export const DoctorProfileSetupPolicySchema = z.object({
    enabled: z.boolean(),
    required: z.boolean(),
});

export type DoctorProfileSetupPolicy = z.infer<typeof DoctorProfileSetupPolicySchema>;
