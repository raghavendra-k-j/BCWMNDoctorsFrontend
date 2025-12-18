import { z } from 'zod';

// ────────────────────────────────────────────────────────────────────────────
// Create Time Slot Request
// ────────────────────────────────────────────────────────────────────────────

export const CreateTimeSlotReqSchema = z.object({
    doctorId: z.number(),
    startsAt: z.string(), // ISO 8601 datetime
    endsAt: z.string(),   // ISO 8601 datetime
});

export type CreateTimeSlotReq = z.infer<typeof CreateTimeSlotReqSchema>;

// ────────────────────────────────────────────────────────────────────────────
// Doctor Timeslot Response
// ────────────────────────────────────────────────────────────────────────────

export const DoctorTimeslotSchema = z.object({
    slotId: z.number(),
    doctorId: z.number(),
    slotDate: z.string(),            // Date only (e.g., "2025-12-15")
    slotStart: z.string(),           // ISO datetime (e.g., "2025-12-15T10:00:00")
    slotEnd: z.string(),             // ISO datetime (e.g., "2025-12-15T10:30:00")
    isBooked: z.boolean(),
    bookedBy: z.string().nullable(),
    status: z.string(),              // "Available", "Booked", "Cancelled", etc.
    bookingDate: z.string().nullable(),
    createdBy: z.number(),
    updatedBy: z.number().nullable(),
    createdAt: z.string(),
    updatedAt: z.string(),
});

export type DoctorTimeslot = z.infer<typeof DoctorTimeslotSchema>;
