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

export const CancellationReqSchema = z.object({
    reason: z.string(),
    // Staff custom refund amount (optional, ignored for patients)
    customRefundAmount: z.number().optional().nullable(),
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