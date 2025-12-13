import { z } from "zod";

export const LoginReqSchema = z.object({
    identifier: z.string(),
    password: z.string(),
    facilityId: z.string(),
});

export type LoginReq = z.infer<typeof LoginReqSchema>;
