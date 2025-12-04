export type JoinCallParams = {
    sessionId: string;
    userName: string;
    sesssionToken: string;
}

export type MediaDeviceInfo = {
    deviceId: string;
    label: string;
};

export type MeetingParticipant = {
    id: number;
    name: string;
    isVideoOn: boolean;
    isMicOn: boolean;
}

export enum MediaDeviceState {
    ON, OFF
}