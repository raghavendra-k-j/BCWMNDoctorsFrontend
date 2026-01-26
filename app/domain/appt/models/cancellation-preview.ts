import { z } from 'zod';
import { ApptStatus } from './appt-status';
import { RefundCalculationSchema } from './refund-calculation';
import { ApptPaymentStatus } from './appt-payment-status';

export const ApptCancellationWindowSchema = z.object({
    allowed: z.boolean(),
    leadTimeMinutes: z.number(),
    deadline: z.string().nullable().transform((val) => val ? new Date(val) : null),
    notAllowedMessage: z.string().optional().nullable(),
});

export type ApptCancellationWindow = z.infer<typeof ApptCancellationWindowSchema>;


/**
 * Payment info within cancellation preview.
 * Contains payment status, amounts, and refund calculation.
 */
export const CancellationPaymentInfoSchema = z.object({
    apptPaymentStatus: z.string().transform((val) => ApptPaymentStatus.requireFromValue(val)),
    isPaymentReceived: z.boolean(),
    isPaymentApproved: z.boolean(),
    totalAmount: z.number(),
    pgFee: z.number().nullable(),
    netAmount: z.number().nullable(),
    refundCalculation: RefundCalculationSchema.nullable(),
});

export type CancellationPaymentInfo = z.infer<typeof CancellationPaymentInfoSchema>;


export const ApptCancellationPreviewSchema = z.object({
    apptId: z.number(),
    apptStatus: z.string().transform((val) => ApptStatus.requireFromValue(val)),
    apptStartsAt: z.string().transform((val) => new Date(val)),
    isFreeAppointment: z.boolean(),
    cancellationWindow: ApptCancellationWindowSchema,
    payment: CancellationPaymentInfoSchema.nullable(),
});

export type ApptCancellationPreview = z.infer<typeof ApptCancellationPreviewSchema>;
