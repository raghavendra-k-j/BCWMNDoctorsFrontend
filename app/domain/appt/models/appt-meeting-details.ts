/**
 * Code Review: COMPLETED
*/

import { UserType } from "@/domain/common/models/user-type";
import { z } from "zod";

export const MeetingParticipantSchema = z.object({
    meetingParticipantId: z.coerce.string(),
    name: z.string(),
    password: z.string().nullable(),
    userType: z.string().nullable().transform((v) => v == null ? null : UserType.requireFromValue(v)),
});

export type MeetingParticipant = z.infer<typeof MeetingParticipantSchema>;


export const ApptMeetingDetailsSchema = z.object({
    apptMeetingId: z.coerce.string(),
    apptId: z.coerce.string(),
    participants: z.array(MeetingParticipantSchema),
});

export type ApptMeetingDetails = z.infer<typeof ApptMeetingDetailsSchema>;