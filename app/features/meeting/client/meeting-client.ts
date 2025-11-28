export interface MeetingUser {
    id: number;
    name: string;
    sharerOn: boolean;
    isInFailover: boolean;
    isVideoOn: boolean;
    isMicOn: boolean;
}

export type JoinMeetingParams = {
    sessionId: string;
    sessionToken: string;
    userName: string;
}

export type PeerStateChangePayload = {
    action: "Start" | "Stop";
    userId: number;
};


export type ActiveShareChangePayload = {
    state: "Active" | "Inactive";
    userId: number;
};


export interface MeetingClient {
    initialize(): Promise<void>;
    join(params: JoinMeetingParams): Promise<void>;
    leave({ endMeeting }: { endMeeting: boolean }): Promise<void>;
    getAllUsers(): Promise<MeetingUser[]>;
    getCurrentUser(): Promise<MeetingUser>;
    getMediaStream(): MeetingClientStream;
    startScreenShare(canvas: HTMLCanvasElement | HTMLVideoElement): Promise<void>;
    stopScreenShare(): Promise<void>;
    isScreenSharingWithVideoElement(): boolean;
    attachShareView(userId: number): Promise<HTMLElement>;
    detachShareView(userId: number): Promise<HTMLElement>;

    on(event: "users-joined" | "users-left", callback: (users: Array<MeetingUser>) => void): void;
    off(event: "users-joined" | "users-left", callback: (users: Array<MeetingUser>) => void): void;

    on(event: "passively-stop-share", callback: () => void): void;
    off(event: "passively-stop-share", callback: () => void): void;

    on(event: "peer-share-state-change", callback: (payload: PeerStateChangePayload) => void): void;
    off(event: "peer-share-state-change", callback: (payload: PeerStateChangePayload) => void): void;
    on(event: "active-share-change", listener: (payload: ActiveShareChangePayload) => void): void;
    off(event: "active-share-change", listener: (payload: ActiveShareChangePayload) => void): void;
}

export interface MeetingClientStream {
    startVideo(): Promise<void>;
    stopVideo(): Promise<void>;
    startAudio(): Promise<void>;
    stopAudio(): Promise<void>;
}