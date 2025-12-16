import { z } from "zod";
import { ApptDoctorInfo } from "./appt-doctor-info";

/**
 * Slot information schema for reschedule history display.
 * Contains slot timing and embedded doctor info.
 */
export const RescheduleSlotInfoSchema = z.object({
    slotId: z.coerce.string(),
    startsAt: z.coerce.date(),
    endsAt: z.coerce.date(),
    doctorInfo: z.unknown().transform((val) => ApptDoctorInfo.fromJson(val as Record<string, unknown>)),
});

export type RescheduleSlotInfo = z.infer<typeof RescheduleSlotInfoSchema>;

export function parseRescheduleSlotInfo(json: unknown): RescheduleSlotInfo {
    return RescheduleSlotInfoSchema.parse(json);
}
