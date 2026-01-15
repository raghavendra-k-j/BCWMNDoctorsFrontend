import { z } from 'zod';
import { ApptStatus } from './appt-status';
import { RefundCalculationSchema } from './refund-calculation';

export const ApptCancellationWindowSchema = z.object({
    allowed: z.boolean(),
    leadTimeMinutes: z.number(),
    deadline: z.string().nullable().transform((val) => val ? new Date(val) : null),
    notAllowedMessage: z.string().nullable(),
});

export type ApptCancellationWindow = z.infer<typeof ApptCancellationWindowSchema>;


export const ApptCancellationPreviewSchema = z.object({
    apptId: z.number(),
    apptStatus: z.string().transform((val) => ApptStatus.requireFromValue(val)),
    apptStartsAt: z.string().transform((val) => new Date(val)),
    freeAppointment: z.boolean(),
    paymentDone: z.boolean(),
    canStaffEditRefundAmount: z.boolean(),
    cancellationWindow: ApptCancellationWindowSchema,
    refundCalculation: RefundCalculationSchema.nullable(),
});

export type ApptCancellationPreview = z.infer<typeof ApptCancellationPreviewSchema>;

