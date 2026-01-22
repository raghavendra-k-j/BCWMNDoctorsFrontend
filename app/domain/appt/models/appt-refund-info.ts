import { z } from "zod";
import { ApptRefundStatus } from "./appt-refund-status";

export const ApptRefundInfoSchema = z.object({
    refundAmount: z.number(),
    status: z.string().transform((v) => ApptRefundStatus.requireFromValue(v)),
    updatedAt: z.coerce.date(),
});

export type ApptRefundInfo = z.infer<typeof ApptRefundInfoSchema>;