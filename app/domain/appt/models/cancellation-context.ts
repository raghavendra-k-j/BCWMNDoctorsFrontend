import { z } from 'zod';

/**
 * Cancellation context schema matching the backend CancellationContext Java class.
 * Provides all information needed to display the cancellation modal.
 */
export const CancellationContextSchema = z.object({
    // Cancellation Eligibility
    computedAt: z.string().nullable(),
    canCancel: z.boolean(),
    cannotCancelReason: z.string().nullable(),
    cancellationDeadline: z.string().nullable(),
    cancellationLeadTimeMinutes: z.number(),

    // Appointment Info
    apptId: z.number(),
    appointmentStartTime: z.string(),
    appointmentStatus: z.string(),

    // Refund Window Info
    fullRefundCutoff: z.string().nullable(),
    fullRefundWindowMinutes: z.number(),
    withinFullRefundWindow: z.boolean(),
    minutesUntilAppointment: z.number(),

    // Payment Info
    freeAppointment: z.boolean(),
    hasPayment: z.boolean(),
    paymentAmount: z.number().nullable(),

    // Refund Computation (only populated if hasPayment = true)
    refundPercentage: z.number(),
    baseRefundAmount: z.number().nullable(),
    finalRefundAmount: z.number().nullable(),
    refundApplicable: z.boolean(),

    // Staff Options
    staffCanEditRefund: z.boolean(),
});

export type CancellationContext = z.infer<typeof CancellationContextSchema>;
