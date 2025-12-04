import type { JsonObject } from "@/core/types/json";

export type ApptMeetingDetailsProps = {
    apptMeetingId: string;
    apptId: string;
    hostLink: string;
    participantLink: string;
};

export class ApptMeetingDetails {

    public readonly apptMeetingId: string;
    public readonly apptId: string;
    public readonly hostLink: string;
    public readonly participantLink: string;

    constructor(props: ApptMeetingDetailsProps) {
        this.apptMeetingId = props.apptMeetingId;
        this.apptId = props.apptId;
        this.hostLink = props.hostLink;
        this.participantLink = props.participantLink;
    }

    static fromJson(json: JsonObject): ApptMeetingDetails {
        return new ApptMeetingDetails({
            apptMeetingId: json.apptMeetingId,
            apptId: json.apptId,
            hostLink: json.hostLink,
            participantLink: json.participantLink,
        });
    }
}