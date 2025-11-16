import { z } from "zod";

export const CreateDoctorFeeReqSchema = z.object({
    doctorId: z.string().optional(),
    feeType: z.string(),
    amount: z.number(),
    displayOrder: z.number().optional(),
    isDefault: z.boolean().optional(),
});

export type CreateDoctorFeeReq = z.infer<typeof CreateDoctorFeeReqSchema>;