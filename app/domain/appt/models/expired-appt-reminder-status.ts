import { z } from "zod";

export const ExpiredApptReminderStatusSchema = z.object({
    count: z.number(),
    reminderIntervalMinutes: z.number(),
    evaluatedAt: z.coerce.date(),
});

export type ExpiredApptReminderStatus = z.infer<typeof ExpiredApptReminderStatusSchema>;
