import type { JsonObject } from "@/core/types/json";
import {z} from "zod";

export const MeetingParticipantSchema = z.object({
    meetingParticipantId: z.string(),
    password: z.string().nullable(),
});

export type MeetingParticipantProps = z.infer<typeof MeetingParticipantSchema>;

export class MeetingParticipant {
    public readonly meetingParticipantId: string;
    public readonly password: string | null;

    constructor(props: MeetingParticipantProps) {
        this.meetingParticipantId = props.meetingParticipantId;
        this.password = props.password;
    }

    static fromJson(json: JsonObject): MeetingParticipant {
        const parsed = MeetingParticipantSchema.parse(json);
        return new MeetingParticipant(parsed);
    }
}

export const ApptMeetingDetailsSchema = z.object({
    apptMeetingId: z.string(),
    apptId: z.string(),
    meetingUid: z.string(),
    participants: z.array(MeetingParticipantSchema),
});

export type ApptMeetingDetailsProps = z.infer<typeof ApptMeetingDetailsSchema>;


export class ApptMeetingDetails {

    public readonly apptMeetingId: string;
    public readonly apptId: string;
    public readonly meetingUid: string;
    public readonly participants: MeetingParticipant[];

    constructor(props: ApptMeetingDetailsProps) {
        this.apptMeetingId = props.apptMeetingId;
        this.apptId = props.apptId;
        this.meetingUid = props.meetingUid;
        this.participants = props.participants.map(p => new MeetingParticipant(p));
    }

    static fromJson(json: JsonObject): ApptMeetingDetails {
        const parsed = ApptMeetingDetailsSchema.parse(json);
        return new ApptMeetingDetails(parsed);
    }
}