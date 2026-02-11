/*
* File having appt cancellation related info model
* Code Review: COMPLETED
*/
import { ActorInfoSchema } from "@/domain/common/models/actor-info";
import { z } from "zod";

export const ApptCancellationInfoSchema = z.object({
    cancellationReason: z.string().nullable(),
    canceledAt: z.coerce.date(),
    isSystemInitiated: z.boolean(),
    cancelledBy: ActorInfoSchema.extend({
        userType: z.string()
    }).optional().nullable()
});

export type ApptCancellationInfo = z.infer<typeof ApptCancellationInfoSchema>;
