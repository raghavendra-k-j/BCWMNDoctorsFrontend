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
//#endregion

//#region Meeting Token
export const MeetingTokenSchema = z.object({
    meetingParticipantId: z.coerce.string(),
    sessionId: z.string(),
    sessionToken: z.string(),
    videoProviderToken: z.string(),
    sessionStartedAt: z.coerce.date(),
});

export type MeetingToken = z.infer<typeof MeetingTokenSchema>;
//#endregion

//#region Active Meeting
export const ActiveMeetingInfoSchema = z.object({
    apptId: z.coerce.string(),
    apptMeetingId: z.string(),
    patientId: z.coerce.string(),
});

export type ActiveMeetingInfo = z.infer<typeof ActiveMeetingInfoSchema>;
//#endregion

//#region Meeting Status
export const ParticipantStatusInfoSchema = z.object({
    participantId: z.string(),
    role: z.enum(AttendeeRole).nullable(),
    effectivePresenceLocation: z.enum(PresenceLocation),
    lastActiveAt: z.coerce.date().nullable(),
});
export type ParticipantStatusInfo = z.infer<typeof ParticipantStatusInfoSchema>;

export const MeetingStatusResSchema = z.object({
    isStarted: z.boolean(),
    startedAt: z.coerce.date().nullable(),
    participants: z.array(ParticipantStatusInfoSchema),
    isLiveNow: z.boolean(),
});
export type MeetingStatusRes = z.infer<typeof MeetingStatusResSchema>;

export type HeartbeatReq = {
    participantId: string;
    password: string;
    sessionToken: string | null;
    location: PresenceLocation;
}
//#endregion