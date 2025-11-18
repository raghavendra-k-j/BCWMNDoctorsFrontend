import { z } from 'zod';

export const CreateApptReqSchema = z.object({
    patientId: z.string(),
    slotId: z.string(),
    consultationType: z.string(),
    feeId: z.string(),
    customFeeAmount: z.number().optional().nullable(), 
    reason: z.string(),
    symptoms: z.string().optional().nullable(),
});

export type CreateApptReq = z.infer<typeof CreateApptReqSchema>;

export const CancellationReqSchema = z.object({
    reason: z.string(),
    amount: z.number(),
    appointmentId: z.string(),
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