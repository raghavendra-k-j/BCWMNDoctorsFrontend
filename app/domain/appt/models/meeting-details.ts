import type { JsonObject } from "@/core/types/json";
import { z } from "zod";
import { ApptDoctorInfoSchema } from "./appt-doctor-info";
import { MeetingParticipantSchema } from "./appt-meeting-details";
import { ApptPatientInfoSchema } from "./appt-patient-info";
import { ApptStatus } from "./appt-status";

export enum AttendeeRole {
    DOCTOR = "DOCTOR",
    PATIENT = "PATIENT",
    GUEST = "GUEST",
}

export enum PresenceLocation {
    OFFLINE = "OFFLINE",
    IN_LOBBY = "IN_LOBBY",
    IN_CALL = "IN_CALL",
}

//#region Meeting Details
export const MeetingDetailsSchema = z.object({
    apptId: z.coerce.string(),
    apptStatus: z.string().transform((val) => ApptStatus.requireFromValue(val)),
    attendeeRole: z.enum(AttendeeRole),
    sessionId: z.string(),
    meetingParticipantId: z.coerce.string(),
    doctorInfo: ApptDoctorInfoSchema,
    doctorParticipantId: z.coerce.string(),
    patientInfo: ApptPatientInfoSchema,
    patientParticipantId: z.coerce.string(),
    guests: z.array(MeetingParticipantSchema).default([]),
    startsAt: z.coerce.date(),
    endsAt: z.coerce.date(),
    durationInMinutes: z.number().optional(),
    startedAt: z.coerce.date().nullable(),
    endedAt: z.coerce.date().nullable(),
});

export type MeetingDetails = z.infer<typeof MeetingDetailsSchema>;

export function parseMeetingDetails(json: JsonObject) {
    return MeetingDetailsSchema.parse(json);
}
//#endregion

//#region Meeting Token
export const MeetingTokenSchema = z.object({
    meetingParticipantId: z.coerce.string(),
    sessionId: z.string(),
    sessionToken: z.string(),
    videoProviderToken: z.string(),
});

export type MeetingToken = z.infer<typeof MeetingTokenSchema>;

export function parseMeetingToken(json: JsonObject) {
    return MeetingTokenSchema.parse(json);
}
//#endregion

//#region Active Meeting
export const ActiveMeetingInfoSchema = z.object({
    apptId: z.coerce.string(),
    apptMeetingId: z.string(),
});

export type ActiveMeetingInfo = z.infer<typeof ActiveMeetingInfoSchema>;

export function parseActiveMeetingInfo(json: JsonObject) {
    return ActiveMeetingInfoSchema.parse(json);
}
//#endregion

//#region Heartbeat / Meeting Status
export const HeartbeatParticipantSchema = z.object({
    participantId: z.string(),
    role: z.enum(AttendeeRole).nullable(),
    presenceLocation: z.enum(PresenceLocation),
    lastActiveAt: z.string().nullable().transform(val => val ? new Date(val) : null),
});

export const HeartbeatResponseSchema = z.object({
    isStarted: z.boolean(),
    startedAt: z.string().nullable().transform(val => val ? new Date(val) : null),
    participants: z.array(HeartbeatParticipantSchema),
    isLiveNow: z.boolean(),
});

export type HeartbeatParticipant = z.infer<typeof HeartbeatParticipantSchema>;
export type HeartbeatResponse = z.infer<typeof HeartbeatResponseSchema>;

export function parseHeartbeatResponse(json: JsonObject) {
    return HeartbeatResponseSchema.parse(json);
}

export interface HeartbeatRequest {
    participantId: string;
    password: string;
    location: PresenceLocation;
}
//#endregion