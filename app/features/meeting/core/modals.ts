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
    isScreenSharing: boolean;
    isInFailover: boolean;
}

export interface MeetingParticipantPayload {
    id: number;
    name?: string;
    isVideoOn?: boolean;
    isMicOn?: boolean;
    isScreenSharing?: boolean;
    isInFailover?: boolean;
}

//#region Screen Share Types
export type PeerScreenShareStateChangePayload = {
    action: 'Start' | 'Stop';
    userId: number;
};

export type ActiveScreenShareChangePayload = {
    state: 'Active' | 'Inactive';
    userId: number;
};

export enum ScreenShareState {
    IDLE = 'idle',
    SHARING = 'sharing',
    VIEWING = 'viewing',
}
//#endregion

export type ActiveSpeaker = {
    userId: number;
};