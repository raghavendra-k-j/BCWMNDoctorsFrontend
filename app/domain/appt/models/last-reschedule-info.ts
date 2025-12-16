import { z } from "zod";
import { RescheduleSlotInfoSchema } from "./reschedule-slot-info";

/**
 * Simplified reschedule info schema for ApptDetails.
 * Shows only the most recent reschedule with previous slot info.
 */
export const LastRescheduleInfoSchema = z.object({
    apptRescheduleId: z.coerce.string(),
    previousSlot: RescheduleSlotInfoSchema,
    rescheduleReason: z.string().nullable(),
    rescheduledAt: z.coerce.date(),
    totalRescheduleCount: z.number().default(0),
});

export type LastRescheduleInfo = z.infer<typeof LastRescheduleInfoSchema>;

export function parseLastRescheduleInfo(json: unknown): LastRescheduleInfo {
    return LastRescheduleInfoSchema.parse(json);
}
