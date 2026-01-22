/**
 * Code Review: COMPLETED
*/

import { z } from "zod";

export const ApptSlotInfoSchema = z.object({
    slotId: z.coerce.string(),
    startsAt: z.string().transform((v) => new Date(v)),
    endsAt: z.string().transform((v) => new Date(v)),
    holdExpiresAt: z.string().nullable().transform((v) => v ? new Date(v) : null),
    isHoldExpired: z.boolean().nullable(),
});

export type ApptSlotInfo = z.infer<typeof ApptSlotInfoSchema>;