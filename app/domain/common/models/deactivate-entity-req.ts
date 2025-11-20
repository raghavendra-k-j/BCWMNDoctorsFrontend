import { z } from "zod";

export const DeactivateEntityReqSchema = z.object({
    reason: z.string(),
});

export type DeactivateEntityReq = z.infer<typeof DeactivateEntityReqSchema>;