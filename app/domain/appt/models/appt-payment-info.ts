import { z } from "zod";
import { ApptPaymentStatus } from "./appt-payment-status";
import { ApptRefundInfoSchema } from "./appt-refund-info";

export const ApptPaymentInfoSchema = z.object({
    apptPaymentId: z.coerce.string(),
    apptId: z.coerce.string(),
    status: z.string().transform((v) => ApptPaymentStatus.requireFromValue(v)),
    
    totalAmount: z.number(),
    pgFee: z.number().nullable(),
    netAmount: z.number().nullable(),

    isPaymentReceived: z.boolean(),
    isPaymentApproved: z.boolean().nullable(),
    isPaymentReceivedPostCancel: z.boolean(),
    

    pgOrderId: z.string().nullable(),
    pgPaymentId: z.string().nullable(),

    paidAt: z.coerce.date().nullable(),
    updatedAt: z.coerce.date(),
    refundInfo: ApptRefundInfoSchema.nullable(),
});

export type ApptPaymentInfo = z.infer<typeof ApptPaymentInfoSchema>;
