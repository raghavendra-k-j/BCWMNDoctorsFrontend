/*
* File having appt cancellation related info model
* Code Review: COMPLETED
*/
import { ActorInfoSchema } from "@/domain/common/models/actor-info";
import { z } from "zod";

export const ApptCancellationInfoSchema = z.object({
    reasonCode: z.string().nullable().optional(),
    reasonLabel: z.string().nullable().optional(),
    cancellationReason: z.string().nullable(),
    canceledAt: z.coerce.date(),
    isSystemInitiated: z.boolean(),
    cancelledBy: ActorInfoSchema.optional().nullable()
});

export type ApptCancellationInfo = z.infer<typeof ApptCancellationInfoSchema>;
