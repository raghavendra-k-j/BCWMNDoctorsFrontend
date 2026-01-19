import { z } from "zod";
import { RefundTier } from "./refund-tier";

export const RefundCalculationSchema = z.object({
    amountPaid: z.number(),
    pgFee: z.number(),
    amountAfterPgFee: z.number(),
    refundTier: z.string().transform((val) => RefundTier.requireFromValue(val)),
    earlyRefundCutoffTime: z.string().transform((val) => new Date(val)),
    earlyRefundCutoffMinutes: z.number(),
    refundPercentage: z.number(),
    calculatedRefundAmount: z.number()
});

export type RefundCalculation = z.infer<typeof RefundCalculationSchema>;
