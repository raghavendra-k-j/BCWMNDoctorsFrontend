/**
 * Code Review: COMPLETED
 */

import { z } from "zod";
import { ActorInfoSchema } from "@/domain/common/models/actor-info";
import { RescheduleSlotInfoSchema } from "./reschedule-slot-info";

/**
 * Single reschedule history item with full details about the change.
 */
export const RescheduleHistoryItemSchema = z.object({
    apptRescheduleId: z.coerce.string(),
    apptId: z.coerce.string(),
    previousSlot: RescheduleSlotInfoSchema,
    newSlot: RescheduleSlotInfoSchema,
    rescheduleReason: z.string().nullable(),
    rescheduledBy: ActorInfoSchema.nullable(),
    rescheduledAt: z.coerce.date(),
});

export type RescheduleHistoryItem = z.infer<typeof RescheduleHistoryItemSchema>;
