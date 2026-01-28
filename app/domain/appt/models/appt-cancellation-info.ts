/*
* File having appt cancellation related info model
* Code Review: COMPLETED
*/
import { z } from "zod";

export const ApptCancellationInfoSchema = z.object({
    cancellationReason: z.string(),
    canceledAt: z.coerce.date(),
});

export type ApptCancellationInfo = z.infer<typeof ApptCancellationInfoSchema>;
