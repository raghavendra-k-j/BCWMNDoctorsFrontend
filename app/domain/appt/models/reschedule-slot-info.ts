/**
 * Code Review: COMPLETED
*/

import { z } from "zod";
import { ApptDoctorInfoSchema } from "./appt-doctor-info";

/**
 * Slot information schema for reschedule history display.
 * Contains slot timing and embedded doctor info.
 */
export const RescheduleSlotInfoSchema = z.object({
    slotId: z.coerce.string(),
    startsAt: z.coerce.date(),
    endsAt: z.coerce.date(),
    doctorInfo: ApptDoctorInfoSchema,
});

export type RescheduleSlotInfo = z.infer<typeof RescheduleSlotInfoSchema>;