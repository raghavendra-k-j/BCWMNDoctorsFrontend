import type { JsonObject } from "@/core/types/json";
import {z} from "zod";
import { UserType } from "@/domain/common/models/user-type";

export const MeetingParticipantSchema = z.object({
    meetingParticipantId: z.string(),
    password: z.string().nullable(),
    userType: z.string(),
});

export type MeetingParticipantProps = z.infer<typeof MeetingParticipantSchema>;

export class MeetingParticipant {
    public readonly meetingParticipantId: string;
    public readonly password: string | null;
    public readonly userType: UserType;

    constructor(props: MeetingParticipantProps) {
        this.meetingParticipantId = props.meetingParticipantId;
        this.password = props.password;
        this.userType = UserType.requireFromValue(props.userType);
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

    /**
     * Finds a participant by their user type.
     * @param userType - The user type to search for (PATIENT or STAFF)
     * @returns The matching participant or undefined if not found
     */
    findParticipantByUserType(userType: UserType): MeetingParticipant | undefined {
        return this.participants.find(p => p.userType.value === userType.value);
    }

    /**
     * Gets the patient participant from the meeting details.
     * @returns The patient participant or undefined if not found
     */
    get patientParticipant(): MeetingParticipant | undefined {
        return this.findParticipantByUserType(UserType.PATIENT);
    }

    /**
     * Gets the staff participant from the meeting details.
     * @returns The staff participant or undefined if not found
     */
    get staffParticipant(): MeetingParticipant | undefined {
        return this.findParticipantByUserType(UserType.STAFF);
    }
}