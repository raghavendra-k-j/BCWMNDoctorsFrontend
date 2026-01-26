import { z } from "zod";
import { RefundTier } from "./refund-tier";

export const RefundCalculationSchema = z.object({
    refundTier: z.string().transform((val) => RefundTier.requireFromValue(val)),
    earlyRefundCutoffMinutes: z.number(),
    earlyRefundCutoffTime: z.string().nullable().transform((val) => val ? new Date(val) : null),
    refundPercentage: z.number(),
    calculatedRefundAmount: z.number(),
    minRefundProcessingThreshold: z.number(),
    isBelowMinRefundThreshold: z.boolean(),
    refundAmount: z.number(),
});

export type RefundCalculation = z.infer<typeof RefundCalculationSchema>;
