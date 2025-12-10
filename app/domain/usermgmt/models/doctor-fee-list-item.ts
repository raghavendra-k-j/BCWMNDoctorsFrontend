import { z } from "zod";

export const DoctorFeeListItemSchema = z.object({
    feeId: z.string(),
    feeType: z.string().nullable(),
    amount: z.number(),
    isCustom: z.boolean().nullable(),
    minAmount: z.number().nullable(),
    maxAmount: z.number().nullable(),
    isActive: z.boolean().optional(),
});

export type DoctorFeeListItem = z.infer<typeof DoctorFeeListItemSchema>;