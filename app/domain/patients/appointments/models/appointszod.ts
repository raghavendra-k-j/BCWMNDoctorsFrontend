// appointszod.ts - Add a response wrapper schema
import { z } from "zod";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";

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
    // CHANGED: Make paymentStatus nullable and handle null values
    paymentStatus: z.string()
        .nullable()
        .transform((s) => s ? ApptPaymentStatus.requireFromValue(s) : null),
    createdAt: z.string().transform(val => new Date(val)),
});

// Add this new schema for the paginated response
export const ApptListResponseSchema = z.object({
    content: z.array(ApptListItemSchema),
    totalElements: z.number(),
    pageNumber: z.number(),
    pageSize: z.number(),
});

export type ApptListItem = z.infer<typeof ApptListItemSchema>;
export type ApptListResponse = z.infer<typeof ApptListResponseSchema>;