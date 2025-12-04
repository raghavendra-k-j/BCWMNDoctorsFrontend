import type { Participant } from "@zoom/videosdk";
import type { MeetingParticipant } from "./modals";

export function mapMeetingParticipant(participant: Participant): MeetingParticipant {
    return {
        id: participant.userId,
        name: participant.displayName,
    };
}
