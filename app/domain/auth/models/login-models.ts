import { z } from "zod";

export const LoginReqSchema = z.object({
    identifier: z.string(),
    password: z.string(),
    facilityId: z.number(),
    branchId: z.number()
});

export type LoginReq = z.infer<typeof LoginReqSchema>;
