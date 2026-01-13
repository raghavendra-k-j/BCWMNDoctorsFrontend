import { z } from "zod";

export const AppointmentDetailsSchema = z.object({
  appointmentId: z.number().nullable().optional(),
  patientId: z.number().nullable().optional(),
  aptDate: z.string().nullable().optional(),
  startTime: z.string().nullable().optional(),
  consultationType: z.string().nullable().optional(),
  status: z.string().nullable().optional(),
  reason: z.string().nullable().optional(),
  amount: z.number().nullable().optional(),
  paymentStatus: z.string().nullable().optional(),
});

export type AppointmentDetails = z.infer<typeof AppointmentDetailsSchema>;
