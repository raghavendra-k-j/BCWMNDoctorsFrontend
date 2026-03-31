import { z } from 'zod';
import { ApptStatus } from './appt-status';
import { RefundCalculationSchema } from './refund-calculation';
import { ApptPaymentStatus } from './appt-payment-status';
import { ApptRefundPolicySchema } from './appt-refund-policy';
import { ApptCancellationRestrictionSchema } from './appt-cancellation-restriction';

export const ApptCancellationWindowSchema = z.object({
    allowed: z.boolean(),
    leadTimeMinutes: z.number(),
    deadline: z.coerce.date().nullable(),
    wrtDateTime: z.coerce.date(),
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

export const CancellationReasonInfoSchema = z.object({
    reasonCode: z.string(),
    label: z.string(),
    refundPolicy: ApptRefundPolicySchema,
});

export type CancellationReasonInfo = z.infer<typeof CancellationReasonInfoSchema>;

export const ApptCancellationPreviewSchema = z.object({
    apptId: z.number(),
    apptStatus: z.string().transform((val) => ApptStatus.requireFromValue(val)),
    apptStartsAt: z.string().transform((val) => new Date(val)),
    isFreeAppointment: z.boolean(),
    cancellationWindow: ApptCancellationWindowSchema,
    payment: CancellationPaymentInfoSchema.nullable(),
    restriction: ApptCancellationRestrictionSchema.nullish().transform((value) => value ?? null),
    cancellationReasons: z.array(CancellationReasonInfoSchema),
});

export type ApptCancellationPreview = z.infer<typeof ApptCancellationPreviewSchema>;
