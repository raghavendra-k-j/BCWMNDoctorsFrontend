import { z } from 'zod';
import { MeetingParticipantSchema } from "./appt-meeting-details";

//#region Create Appointment
export const CreateApptReqSchema = z.object({
    patientId: z.string(),
    slotId: z.string(),
    consultationMode: z.string(),
    clinicalCategoryId: z.string(),
    apptTypeId: z.string(),
    reason: z.string(),
    symptoms: z.string().optional().nullable(),
    hasMedicalRecordsToUpload: z.boolean(),
    totalAmount: z.number(),
});
export type CreateApptReq = z.infer<typeof CreateApptReqSchema>;
//#endregion

//#region Cancel Appointment
export const CancellationReqSchema = z.object({
    reasonCode: z.string(),
    reason: z.string(),
    customRefundAmount: z.number().optional(),
});
export type CancellationReq = z.infer<typeof CancellationReqSchema>;
//#endregion

//#region Reschedule Appointment
export const RescheduleReqSchema = z.object({
    newSlotId: z.string(),
    rescheduleReason: z.string(),
});
export type RescheduleReq = z.infer<typeof RescheduleReqSchema>;
//#endregion

//#region Meeting Participants (Guest)
export const AddGuestParticipantReqSchema = z.object({
    guestName: z.string(),
});
export type AddGuestParticipantReq = z.infer<typeof AddGuestParticipantReqSchema>;

export const AddGuestParticipantResSchema = MeetingParticipantSchema;
export type AddGuestParticipantRes = z.infer<typeof AddGuestParticipantResSchema>;
//#endregion

//#region Verify Slot Availability
export const VerifySlotAvailabilityReqSchema = z.object({
    slotId: z.string(),
    patientId: z.string().optional(),
});
export type VerifySlotAvailabilityReq = z.infer<typeof VerifySlotAvailabilityReqSchema>;

export const VerifySlotAvailabilityResSchema = z.object({
    isAvailable: z.boolean(),
});
export type VerifySlotAvailabilityRes = z.infer<typeof VerifySlotAvailabilityResSchema>;
//#endregion
