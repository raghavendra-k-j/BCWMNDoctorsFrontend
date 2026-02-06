import { z } from 'zod';

//#region Create Appointment
export const CreateApptReqSchema = z.object({
    patientId: z.string(),
    slotId: z.string(),
    consultationMode: z.string(),
    clinicalCategoryId: z.string(),
    apptTypeId: z.string(),
    reason: z.string(),
    symptoms: z.string().optional().nullable(),
    hasRecordsToUpload: z.boolean(),
    totalAmount: z.number(),
});
export type CreateApptReq = z.infer<typeof CreateApptReqSchema>;
//#endregion



//#region Cancel Appointment
export const CancellationReqSchema = z.object({
    reason: z.string(),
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


//#region Complete Appointment
export const ConmpleteApptReqSchema = z.object({
    visitId: z.string(),
});
export type ConmpleteApptReq = z.infer<typeof ConmpleteApptReqSchema>;
//#endregion

//#region Meeting Participants (Guest)
// Add Guest Participant
export const AddGuestParticipantReqSchema = z.object({
    guestName: z.string(),
});
export type AddGuestParticipantReq = z.infer<typeof AddGuestParticipantReqSchema>;

import { MeetingParticipantSchema } from "./appt-meeting-details";

export const AddGuestParticipantResSchema = MeetingParticipantSchema;
export type AddGuestParticipantRes = z.infer<typeof AddGuestParticipantResSchema>;
//#endregion