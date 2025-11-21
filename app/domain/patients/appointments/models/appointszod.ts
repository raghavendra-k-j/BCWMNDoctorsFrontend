/* --------------------------------------------------
   APPOINTMENT DETAILS (ZOD)
-------------------------------------------------- */
import { z } from "zod";

export const AppointmentApiSchema = z.object({
  apptId: z.number(),
  apptCode: z.string(),
  apptUid: z.string(),
  status: z.string(),

  patientInfo: z.object({
    patientId: z.number(),
    hospitalNo: z.string(),
    name: z.string(),
    profilePictureUrl: z.string().nullable(),
    phone: z.string(),
    email: z.string(),
  }),

  doctorInfo: z.object({
    doctorId: z.number(),
    firstName: z.string(),
    lastName: z.string(),
    profilePictureUrl: z.string().nullable(),
    showProfilePicture: z.boolean(),
    email: z.string(),
    phone: z.string(),
    speciality: z.string(),
  }),

  slotInfo: z.object({
    slotId: z.number(),
    startsAt: z.string(),
    endsAt: z.string(),
  }),

  paymentInfo: z.object({
    apptPaymentId: z.number(),
    apptPaymentUid: z.string(),
    apptId: z.number(),
    status: z.string(),
    totalAmount: z.number(),
    pgRefId: z.string(),
  }),

  consultationType: z.string(),
  reason: z.string(),
  symptoms: z.string(),
});

export type AppointmentApi = z.infer<typeof AppointmentApiSchema>;
