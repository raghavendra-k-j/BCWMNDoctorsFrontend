import type { JsonObject } from "@/core/types/json";

export type ApptMeetingDetailsProps = {
    apptMeetingId: string;
    apptId: string;
    doctorLink: string;
    coHostLink: string;
    patientLink: string;
    coParticipantLink: string;
};

export class ApptMeetingDetails {

    public readonly apptMeetingId: string;
    public readonly apptId: string;
    public readonly doctorLink: string;
    public readonly coHostLink: string;
    public readonly patientLink: string;
    public readonly coParticipantLink: string;

    constructor(props: ApptMeetingDetailsProps) {
        this.apptMeetingId = props.apptMeetingId;
        this.apptId = props.apptId;
        this.doctorLink = props.doctorLink;
        this.coHostLink = props.coHostLink;
        this.patientLink = props.patientLink;
        this.coParticipantLink = props.coParticipantLink;
    }

    static fromJson(json: JsonObject): ApptMeetingDetails {
        return new ApptMeetingDetails({
            apptMeetingId: json.apptMeetingId.toString(),
            apptId: json.apptId.toString(),
            doctorLink: json.doctorLink,
            coHostLink: json.coHostLink,
            patientLink: json.patientLink,
            coParticipantLink: json.coParticipantLink,
        });
    }

    toJson(): JsonObject {
        return {
            apptMeetingId: this.apptMeetingId,
            apptId: this.apptId,
            doctorLink: this.doctorLink,
            coHostLink: this.coHostLink,
            patientLink: this.patientLink,
            coParticipantLink: this.coParticipantLink,
        };
    }
}