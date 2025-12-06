import type { ChatMessage, Participant, ParticipantPropertiesPayload } from "@zoom/videosdk";
import type { MeetingChatMessage, MeetingParticipant, MeetingParticipantPayload } from "./modals";
import type { MediaDeviceInfo as MeetingMediaDeviceInfo } from "./modals";

export function mapMeetingParticipant(participant: Participant): MeetingParticipant {
    return {
        id: participant.userId,
        name: participant.displayName,
        isVideoOn: participant.bVideoOn || false,
        isMicOn: participant.audio !== "" && participant.muted === false,
        isScreenSharing: participant.sharerOn || false,
        isInFailover: participant.isInFailover || false
    };
}

export function mapMeetingParticipantPayload(participant: ParticipantPropertiesPayload): MeetingParticipantPayload {
    return {
        id: participant.userId,
        name: participant.displayName,
        isVideoOn: participant.bVideoOn,
        isMicOn: participant.audio !== undefined ? (participant.audio !== "" && participant.muted === false) : undefined,
        isScreenSharing: participant.sharerOn,
        isInFailover: participant.isInFailover
    };
}


export function mapMediaDeviceInfo(device: MediaDeviceInfo): MeetingMediaDeviceInfo {
    return {
        deviceId: device.deviceId,
        label: device.label
    };
}

export function mapMeetingChatMessage(message: ChatMessage): MeetingChatMessage {
    return {
        id: message.id,
        message: message.message || "",
        sender: {
            userId: message.sender.userId,
            name: message.sender.name,
        },
        timestamp: message.timestamp,
    };
}