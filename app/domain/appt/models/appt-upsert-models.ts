import { z } from 'zod';



export const CreateApptReqSchema = z.object({
    patientId: z.string(),
    slotId: z.string(),
    consultationMode: z.string(),
    clinicalCategoryId: z.string(),
    apptTypeId: z.string(),
    reason: z.string(),
    symptoms: z.string().optional().nullable(),
    totalAmount: z.number(),
});

export type CreateApptReq = z.infer<typeof CreateApptReqSchema>;

export const CancellationReqSchema = z.object({
    reason: z.string(),
});

export type CancellationReq = z.infer<typeof CancellationReqSchema>;

export const RescheduleReqSchema = z.object({
    appointmentId: z.string(),
    slotId: z.string(),
    reason: z.string().nullable(),
});

export type RescheduleReq = z.infer<typeof RescheduleReqSchema>;

export const ApptCancelMetaDataSchema = z.object({
    maxRefundAmount: z.number(),
    defaultRefundAmount: z.number(),
    minRefundAmount: z.number(),
    canEditRefundAmount: z.boolean(),
});

export type ApptCancelMetaData = z.infer<typeof ApptCancelMetaDataSchema>;