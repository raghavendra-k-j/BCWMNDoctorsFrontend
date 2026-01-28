import { z } from "zod";
import { ApptStatus } from "./appt-status";
import { ApptPaymentStatus } from "./appt-payment-status";

export const ApptListItemSchema = z.object({
    apptId: z.string(),
    patientId: z.coerce.string(),
    patientName: z.string(),
    doctorId: z.coerce.string(),
    doctorFirstName: z.string(),
    doctorLastName: z.string().nullable(),
    slotStartsAt: z.string().transform(val => new Date(val)),
    slotEndsAt: z.string().transform(val => new Date(val)),
    status: z.string().transform((s) => ApptStatus.requireFromValue(s)),
    paymentStatus: z.string().transform((s) => ApptPaymentStatus.fromValue(s)).nullable(),
    isFreeAppointment: z.boolean(),
    haveMedicalRecords: z.boolean().optional(),
    reportsUploaded: z.boolean().optional(),
    hasRecordsToUpload: z.boolean(),
    createdAt: z.string().transform(val => new Date(val)),
});

export type ApptListItem = z.infer<typeof ApptListItemSchema>;