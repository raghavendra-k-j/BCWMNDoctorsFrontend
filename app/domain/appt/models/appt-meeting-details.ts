import { UserType } from "@/domain/common/models/user-type";
import { z } from "zod";

export const MeetingParticipantSchema = z.object({
    meetingParticipantId: z.coerce.string(),
    name: z.string(),
    password: z.string().nullable(),
    userType: z.string().nullable().transform((v) => v == null ? null : UserType.requireFromValue(v)),
    joinedAt: z.coerce.date().nullable(),
    isJoined: z.boolean(),
    presenceLocation: z.enum(["OFFLINE", "IN_LOBBY", "IN_CALL"]).nullable(),
});

export type MeetingParticipant = z.infer<typeof MeetingParticipantSchema>;


export const ApptMeetingDetailsSchema = z.object({
    apptMeetingId: z.coerce.string(),
    apptId: z.coerce.string(),
    participants: z.array(MeetingParticipantSchema),
    isStarted: z.boolean(),
    startedAt: z.coerce.date().nullable(),
    isLiveNow: z.boolean(),
});

export type ApptMeetingDetails = z.infer<typeof ApptMeetingDetailsSchema>;