/* --------------------------------------------------
   APPOINTMENT DETAILS (ZOD)
-------------------------------------------------- */
import { z } from "zod";

export const AppointmentApiSchema = z.object({
  apptId: z.coerce.number(),
  apptCode: z.string(),
  apptUid: z.string(),
  status: z.string(),

  patientInfo: z.object({
    patientId: z.coerce.number(),
    hospitalNo: z.string(),
    name: z.string(),
    profilePictureUrl: z.string().nullable(),
    phone: z.string(),
    email: z.string(),
  }),

  doctorInfo: z.object({
    doctorId: z.coerce.number(),
    firstName: z.string(),
    lastName: z.string(),
    profilePictureUrl: z.string().nullable(),
    showProfilePicture: z.boolean(),
    email: z.string(),
    phone: z.string(),
    speciality: z.string(),
  }),

  slotInfo: z.object({
    slotId: z.coerce.number(),
    startsAt: z.string(),
    endsAt: z.string(),
  }),

  paymentInfo: z.object({
    apptPaymentId: z.coerce.number(),
    apptPaymentUid: z.string(),
    apptId: z.coerce.number(),
    status: z.string(),
    totalAmount: z.coerce.number(),
    pgRefId: z.string().nullable(),   // FIX: API returns null
  }),

  consultationType: z.string(),
  reason: z.string(),
  symptoms: z.string().nullable(),    // FIX: API returns null
});


export type AppointmentApi = z.infer<typeof AppointmentApiSchema>;
