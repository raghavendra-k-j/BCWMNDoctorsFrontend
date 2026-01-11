import type { AttendeeRole, MeetingToken } from "@/domain/appt/models/meeting-details";


export enum MeetingViewMode {
    PAGE,
    IN_APP
}

export enum CallPhase {
    PRE_CALL, CALL_ROOM, POST_CALL
}

export enum MediaDeviceState {
    ON, OFF
}

export type PostCallReason =
    | "ended_by_user"          // User clicked "End Call"
    | "ended_by_host"          // Host ended the meeting
    | "kicked_by_host"         // Host kicked the user
    | "connection_failed"      // Connection failed with error
    | "meeting_completed"      // Meeting is marked as completed in backend
    | "joined_another_session" // User joined from another device/tab
    | "no_participants";       // No other participants joined for too long

/* 
A representation of the participant from the link type
*/
export type LocalParticipant = {
    id: string;
    name: string;
    profilePictureUrl?: string | null;
    role: AttendeeRole;
}

export enum ActivePermissionModal {
    CAMERA_DENIED, MICROPHONE_DENIED, CAMERA_MICROPHONE
}

export type CallRoomParams = {
    localParticipant: LocalParticipant;
    meetingToken: MeetingToken;
}

//#region Device Change Events
export type DeviceChangeEvent =
    | 'microphone-change'
    | 'speaker-change'
    | 'camera-change';

export type DeviceChangePayload = {
    deviceId: string;
};

export type DeviceChangeCallback = (payload: DeviceChangePayload) => void;
//#endregion


export type MeetingStartCountdown = {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    totalSeconds: number;
    isPast: boolean;
    isEnded: boolean;
}