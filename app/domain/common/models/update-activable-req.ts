import { z } from "zod";

export const UpdateActivatableReqSchema = z.object({
    id: z.number(),
    isActive: z.boolean(),
    inactivatedReason: z.string().nullable(),
});

export type UpdateActivatableReq = z.infer<typeof UpdateActivatableReqSchema>;