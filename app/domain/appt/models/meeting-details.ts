import type { JsonObject } from "@/core/types/json";
import { z } from "zod";
import { ApptStatus } from "./appt-status";

export enum AttendeeRole {
    DOCTOR = "DOCTOR",
    PATIENT = "PATIENT",
    CO_HOST = "CO_HOST",
    CO_PARTICIPANT = "CO_PARTICIPANT",
}

export const MeetingDoctorInfoSchema = z.object({
    doctorId: z.coerce.string(),
    firstName: z.string(),
    lastName: z.string().nullable().optional(),
    username: z.string().nullable().optional(),
    email: z.string().nullable().optional(),
    phone: z.string().nullable().optional(),
    profilePictureUrl: z.string().nullable().optional(),
    showProfilePicture: z.boolean().optional().default(true),
    speciality: z.string().nullable().optional(),
    yearsOfExperience: z.number().nullable().optional(),
});

export type MeetingDoctorInfo = z.infer<typeof MeetingDoctorInfoSchema>;

export const MeetingPatientInfoSchema = z.object({
    patientId: z.coerce.string(),
    name: z.string(),
    email: z.string().nullable().optional(),
    phone: z.string().nullable().optional(),
    phoneSecondary: z.string().nullable().optional(),
    profilePictureUrl: z.string().nullable().optional(),
});

export type MeetingPatientInfo = z.infer<typeof MeetingPatientInfoSchema>;


export const MeetingDetailsSchema = z.object({
    apptId: z.coerce.string(),
    apptStatus: z.string().transform((val) => ApptStatus.requireFromValue(val)),
    attendeeRole: z.enum(AttendeeRole),
    sessionId: z.string(),
    doctorInfo: MeetingDoctorInfoSchema,
    patientInfo: MeetingPatientInfoSchema,
    startsAt: z.string().transform((val) => new Date(val)),
    endsAt: z.string().transform((val) => new Date(val)),
    durationInMinutes: z.number().optional(),
});

export type MeetingDetails = z.infer<typeof MeetingDetailsSchema>;

export function parseMeetingDetails(json: JsonObject) {
    // // Manipulate start date and end date near now for testing purpose
    // let now = new Date();
    // let startDate = new Date(now.getTime() + 0.1 * 60 * 1000); // Starts now
    // let endDate = new Date(startDate.getTime() + 1 * 60 * 1000); // Ends after 1 minute
    // json['startsAt'] = startDate.toISOString();
    // json['endsAt'] = endDate.toISOString();
    return MeetingDetailsSchema.parse(json);
}

export const MeetingTokenSchema = z.object({
    sessionId: z.string(),
    token: z.string(),
});

export type MeetingToken = z.infer<typeof MeetingTokenSchema>;

export function parseMeetingToken(json: JsonObject) {
    return MeetingTokenSchema.parse(json);
}