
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
    userIdentity: string;
}

export interface MeetingParticipantPayload {
    id: number;
    name?: string;
    isVideoOn?: boolean;
    isMicOn?: boolean;
    isScreenSharing?: boolean;
    isInFailover?: boolean;
    userIdentity?: string;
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

export enum VideoQualityLevel {
    LOW = "low",
    MEDIUM = "medium",
    HIGH = "high",
    HD = "hd",
}

export const VIDEO_QUALITY_MAP: Record<VideoQualityLevel, number> = {
    [VideoQualityLevel.LOW]: 0,    // 90P
    [VideoQualityLevel.MEDIUM]: 2, // 360P
    [VideoQualityLevel.HIGH]: 3,   // 720P
    [VideoQualityLevel.HD]: 4,     // 1080P
};

export type MeetingChatMessage = {
    id?: string;
    message: string;
    sender: {
        userId: number;
        name: string;
    };
    timestamp: number;
}


// Data Model for Holding the Internet Speed Test Results
export type SpeedTestCache = {
    downloadSpeedMbps: number;
    uploadSpeedMbps: number;
    timestamp: number; // Unix timestamp in milliseconds
}