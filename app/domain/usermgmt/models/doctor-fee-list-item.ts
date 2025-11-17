import { z } from "zod";

export const DoctorFeeListItemSchema = z.object({
    feeId: z.string(),
    feeType: z.string(),
    amount: z.number(),
    isCustom: z.boolean(),
    minAmount: z.number().nullable(),
    maxAmount: z.number().nullable(),
    isActive: z.boolean().optional(),
});

export type DoctorFeeListItem = z.infer<typeof DoctorFeeListItemSchema>;