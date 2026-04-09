import { z } from "zod";
import { CancellationRefundStatus } from "./cancellation-refund-status";
import { RefundTier } from "./refund-tier";
import { RefundIneligibleReason } from "./refund-ineligible-reason";
import { RefundMode } from "./refund-mode";

export const ApptRefundInfoSchema = z.object({
    refundTier: z.string().transform((v) => RefundTier.requireFromValue(v)),
    refundPercentage: z.number(),
    calculatedRefundAmount: z.number(),
    refundAmount: z.number(),
    refundStatus: z.string().transform((v) => CancellationRefundStatus.requireFromValue(v)),
    ineligibleReason: z.string().nullable().transform((v) => v ? RefundIneligibleReason.requireFromValue(v) : null),
    refundMode: z.string().nullable().transform((v) => v ? RefundMode.requireFromValue(v) : null),
    pgRefundId: z.string().nullable().optional(),
    refundedAt: z.coerce.date().nullable().optional(),
    pgFeeAbsorbed: z.boolean().nullable().optional(),
});

export type ApptRefundInfo = z.infer<typeof ApptRefundInfoSchema>;
