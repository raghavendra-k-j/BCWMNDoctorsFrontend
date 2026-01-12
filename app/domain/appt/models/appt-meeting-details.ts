import type { JsonObject } from "@/core/types/json";
import {z} from "zod";

export const ApptMeetingDetailsSchema = z.object({
    apptMeetingId: z.string(),
    apptId: z.string(),
    meetingUid: z.string(),
});

export type ApptMeetingDetailsProps = z.infer<typeof ApptMeetingDetailsSchema>;


export class ApptMeetingDetails {

    public readonly apptMeetingId: string;
    public readonly apptId: string;
    public readonly meetingUid: string;

    constructor(props: ApptMeetingDetailsProps) {
        this.apptMeetingId = props.apptMeetingId;
        this.apptId = props.apptId;
        this.meetingUid = props.meetingUid;
    }

    static fromJson(json: JsonObject): ApptMeetingDetails {
        const parsed = ApptMeetingDetailsSchema.parse(json);
        return new ApptMeetingDetails(parsed);
    }
}