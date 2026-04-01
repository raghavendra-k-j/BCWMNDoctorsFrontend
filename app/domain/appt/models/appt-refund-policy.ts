import { z } from "zod";
import { ApptRefundPolicyType } from "./appt-refund-policy-type";

export const ApptRefundPolicySchema = z.object({
    type: z.string().transform((value) => ApptRefundPolicyType.requireFromValue(value)),
    refundPercentage: z.number().nullable(),
    absorbPgFee: z.boolean().nullable(),
});

export type ApptRefundPolicy = z.infer<typeof ApptRefundPolicySchema>;
