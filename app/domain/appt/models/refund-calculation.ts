import { z } from "zod";
import { RefundTier } from "./refund-tier";

const RefundPolicyInfoSchema = z.object({
    earlyPercentage: z.number(),
    latePercentage: z.number(),
    earlyRefundCutoffMinutes: z.number(),
});

export const RefundCalculationSchema = z.object({
    refundTier: z.string().transform((val) => RefundTier.requireFromValue(val)),
    earlyRefundCutoffMinutes: z.number(),
    earlyRefundCutoffTime: z.string().nullable().transform((val) => val ? new Date(val) : null),
    refundPercentage: z.number(),
    calculatedRefundAmount: z.number(),
    minRefundProcessingThreshold: z.number(),
    isBelowMinRefundThreshold: z.boolean(),
    refundAmount: z.number(),
    policyInfo: RefundPolicyInfoSchema,
});

export type RefundCalculation = z.infer<typeof RefundCalculationSchema>;
