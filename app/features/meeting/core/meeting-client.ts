import type {
    ActiveScreenShareChangePayload,
    ActiveSpeaker,
    JoinCallParams,
    MeetingParticipant,
    MeetingParticipantPayload,
    PeerScreenShareStateChangePayload
} from "./modals";
import { VideoQualityLevel } from "./modals";

//#region Event Types
export type MeetingClientEvent =
    | 'users-joined'
    | 'users-left'
    | 'users-updated'
    | 'passively-stop-share'
    | 'peer-share-state-change'
    | 'active-share-change'
    | 'active-speaker';

export type MeetingClientEventPayload = {
    'users-joined': MeetingParticipant[];
    'users-left': MeetingParticipant[];
    'users-updated': MeetingParticipantPayload[];
    'passively-stop-share': void;
    'peer-share-state-change': PeerScreenShareStateChangePayload;
    'active-share-change': ActiveScreenShareChangePayload;
    'active-speaker': ActiveSpeaker[];
};
//#endregion

export interface IMeetingClient {
    //#region Lifecycle
    initialize(): Promise<boolean>;
    join(params: JoinCallParams): Promise<void>;
    leave(params: { end: boolean }): Promise<void>;
    //#endregion

    //#region Participants
    getAllParticipants(): Promise<MeetingParticipant[]>;
    readonly currentParticipant: MeetingParticipant | null;
    readonly requireCurrentParticipant: MeetingParticipant;
    removeParticipant(participantId: number): Promise<void>;
    //#endregion

    //#region Audio
    startAudio(): Promise<void>;
    stopAudio(): Promise<void>;
    muteAudio(): Promise<void>;
    unmuteAudio(): Promise<void>;
    //#endregion

    //#region Video
    startVideo(): Promise<void>;
    stopVideo(): Promise<void>;
    attachVideo(id: number, videoQuality: VideoQualityLevel): Promise<HTMLElement | Error>;
    detachVideo(id: number): Promise<void>;
    //#endregion

    //#region Screen Share
    isScreenShareWithVideoElement(): boolean;
    startScreenShare(element: HTMLCanvasElement | HTMLVideoElement): Promise<void>;
    stopScreenShare(): Promise<void>;
    attachShareView(userId: number): Promise<HTMLElement | Error>;
    detachShareView(userId: number): Promise<HTMLElement | HTMLElement[]>;
    //#endregion

    //#region Device Switching
    switchCamera(deviceId: string): Promise<void>;
    switchMicrophone(deviceId: string): Promise<void>;
    switchSpeaker(deviceId: string): Promise<void>;
    //#endregion

    //#region Event Listeners
    on<E extends MeetingClientEvent>(event: E, callback: (payload: MeetingClientEventPayload[E]) => void): void;
    off<E extends MeetingClientEvent>(event: E, callback: (payload: MeetingClientEventPayload[E]) => void): void;
    //#endregion
}