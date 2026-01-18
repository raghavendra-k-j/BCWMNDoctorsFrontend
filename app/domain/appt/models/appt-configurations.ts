import { z } from "zod";

export const ApptSchedulingPolicySchema = z.object({
    bookingDateLimit: z.string().transform((v) => new Date(v)),
    bookingMinAdvanceMinutes: z.number(),
    rescheduleMinAdvanceMinutes: z.number(),
    rescheduleMinLeadTimeMinutes: z.number(),
    cancellationMinLeadTimeMinutes: z.number(),
});

export type ApptSchedulingPolicy = z.infer<typeof ApptSchedulingPolicySchema>;


