import { z } from "zod";
import { ApptStatus } from "./appt-status";
import { ApptPaymentStatus } from "./appt-payment-status";

export const ApptListItemSchema = z.object({
    apptId: z.string(),
    apptCode: z.string(),
    apptUid: z.string(),
    patientName: z.string(),
    doctorFirstName: z.string(),
    doctorLastName: z.string(),
    slotStartsAt: z.string().transform(val => new Date(val)),
    slotEndsAt: z.string().transform(val => new Date(val)),
    status: z.string().transform((s) => ApptStatus.requireFromValue(s)),
    paymentStatus: z.string().transform((s) => ApptPaymentStatus.requireFromValue(s)),
    createdAt: z.string().transform(val => new Date(val)),
});

export type ApptListItem = z.infer<typeof ApptListItemSchema>;