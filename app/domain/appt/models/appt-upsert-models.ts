import { z } from 'zod';



export const CreateApptReqSchema = z.object({
    patientId: z.string(),
    slotId: z.string(),
    consultationMode: z.string(),
    clinicalCategoryId: z.string(),
    apptTypeId: z.string(),
    reason: z.string(),
    symptoms: z.string().optional().nullable(),
    hasMedicalReports: z.boolean(),
    totalAmount: z.number(),
});

export type CreateApptReq = z.infer<typeof CreateApptReqSchema>;

/**
 * Cancellation request schema.
 * Matches backend: ApptCancelReq
 */
export const CancellationReqSchema = z.object({
    /** Reason for cancelling the appointment */
    cancellationReason: z.string(),
    /** Staff override: Custom final refund amount (ignored for patients) */
    customRefundAmount: z.number().optional().nullable(),
    /** Staff override: Reason for editing the refund amount (ignored for patients) */
    amountEditedReason: z.string().optional().nullable(),
});

export type CancellationReq = z.infer<typeof CancellationReqSchema>;

/**
 * Reschedule appointment request schema.
 * Matches backend: RescheduleApptReq (newSlotId, rescheduleReason)
 */
export const RescheduleReqSchema = z.object({
    newSlotId: z.string(),
    rescheduleReason: z.string(),
});

export type RescheduleReq = z.infer<typeof RescheduleReqSchema>;