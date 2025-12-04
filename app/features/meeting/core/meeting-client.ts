import { logger } from "@/core/utils/logger";
import ZoomVideo, { type Participant, type ParticipantPropertiesPayload, type VideoClient, type VideoPlayer, type VideoQuality } from "@zoom/videosdk";
import { mapMeetingParticipant, mapMeetingParticipantPayload } from "./meeting-client-helper";
import type {
    ActiveScreenShareChangePayload,
    ActiveSpeaker,
    JoinCallParams,
    MeetingParticipant,
    MeetingParticipantPayload,
    PeerScreenShareStateChangePayload
} from "./modals";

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

export class MeetingClient {

    private isInitialized: boolean = false;
    _zoomClient: typeof VideoClient | null = null;

    // Event listeners storage
    private _listeners: Map<MeetingClientEvent, Set<Function>> = new Map();

    //#region Common Getters
    get zoomClient(): typeof VideoClient {
        if (!this._zoomClient) {
            throw new Error("Zoom client is not initialized");
        }
        return this._zoomClient;
    }

    get mediaStream() {
        return this.zoomClient.getMediaStream();
    }

    //#endregion


    //#region Initialize Client
    async initialize(): Promise<boolean> {
        if (this.isInitialized) {
            return true;
        }
        const zoomClient = ZoomVideo.createClient();
        await zoomClient.init("en-IN", "CDN", { patchJsMedia: true });
        this._zoomClient = zoomClient;
        this._setupZoomEventListeners();
        this.isInitialized = true;
        return true;
    }
    //#endregion

    //#region Zoom SDK Event Bridging
    private _setupZoomEventListeners() {
        if (!this._zoomClient) return;

        // User events
        this._zoomClient.on('user-added', (payload: ParticipantPropertiesPayload[]) => {
            const users = payload.map(u => mapMeetingParticipant(u as Participant));
            this._emit('users-joined', users);
        });

        this._zoomClient.on('user-removed', (payload: ParticipantPropertiesPayload[]) => {
            const users = payload.map(u => mapMeetingParticipant(u as Participant));
            this._emit('users-left', users);
        });

        this._zoomClient.on('user-updated', (payload: ParticipantPropertiesPayload[]) => {
            const users = payload.map(u => mapMeetingParticipantPayload(u));
            this._emit('users-updated', users);
        });

        // Screen share events
        this._zoomClient.on('passively-stop-share', () => {
            this._emit('passively-stop-share', undefined);
        });

        this._zoomClient.on('peer-share-state-change', (payload: { action: 'Start' | 'Stop'; userId: number }) => {
            this._emit('peer-share-state-change', payload);
        });

        this._zoomClient.on('active-share-change', (payload: { state: 'Active' | 'Inactive'; userId: number }) => {
            this._emit('active-share-change', payload);
        });

        // Audio events
        this._zoomClient.on('active-speaker', (payload: Array<{ userId: number }>) => {
            this._emit('active-speaker', payload);
        });
    }
    //#endregion


    //#region Join / Leave
    async join({ sessionId, userName, sesssionToken }: JoinCallParams): Promise<void> {
        await this.zoomClient.join(sessionId, sesssionToken, userName);
    }

    async leave({ end }: { end: boolean; }): Promise<void> {
        await this.zoomClient.leave(end);
    }
    //#endregion


    //#region Participants
    async getAllParticipants(): Promise<MeetingParticipant[]> {
        const participants = this.zoomClient.getAllUser();
        return participants.map(participant => mapMeetingParticipant(participant));
    }

    get currenParticipant(): MeetingParticipant | null {
        const participant = this.zoomClient.getCurrentUserInfo();
        return participant ? mapMeetingParticipant(participant) : null;
    }

    get requireCurrentParticipant(): MeetingParticipant {
        const participant = this.currenParticipant;
        if (!participant) {
            throw new Error("No current participant available");
        }
        return participant;
    }
    //#endregion Participants


    //#region Audio
    async startAudio() {
        logger.debug("Starting audio stream via MeetingClient");
        await this.mediaStream.startAudio();
    }

    async stopAudio() {
        logger.debug("Stopping audio stream via MeetingClient");
        await this.mediaStream.stopAudio();
    }

    async muteAudio() {
        logger.debug("Muting audio via MeetingClient");
        await this.mediaStream.muteAudio();
    }

    async unmuteAudio() {
        logger.debug("Unmuting audio via MeetingClient");
        await this.mediaStream.unmuteAudio();
    }
    //#endregion Audio


    //#region Video
    async startVideo() {
        logger.debug("Starting video stream via MeetingClient");
        await this.mediaStream.startVideo();
    }

    async stopVideo() {
        logger.debug("Stopping video stream via MeetingClient");
        await this.mediaStream.stopVideo();
    }

    async attachVideo(id: number, videoQuality: VideoQuality): Promise<HTMLElement | Error> {
        logger.debug(`Attaching video for user ${id} via MeetingClient`);
        const result = await this.mediaStream.attachVideo(id, videoQuality);
        if (result instanceof HTMLElement) {
            return result as VideoPlayer;
        }
        const errorMessage = `code: ${result.errorCode}, type: ${result.type}, reason: ${result.reason}`;
        return new Error(errorMessage);
    }

    async detachVideo(id: number): Promise<void> {
        logger.debug(`Detaching video for user ${id} via MeetingClient`);
        await this.mediaStream.detachVideo(id);
    }
    //#endregion Video


    //#region Screen Share
    isScreenShareWithVideoElement(): boolean {
        return this.mediaStream.isStartShareScreenWithVideoElement();
    }

    async startScreenShare(element: HTMLCanvasElement | HTMLVideoElement): Promise<void> {
        logger.debug("Starting screen share via MeetingClient");
        await this.mediaStream.startShareScreen(element);
    }

    async stopScreenShare(): Promise<void> {
        logger.debug("Stopping screen share via MeetingClient");
        await this.mediaStream.stopShareScreen();
    }

    async attachShareView(userId: number): Promise<HTMLElement | Error> {
        logger.debug(`Attaching share view for user ${userId} via MeetingClient`);
        const attachResult = await this.mediaStream.attachShareView(userId);
        if (attachResult instanceof HTMLElement) {
            return attachResult as HTMLElement;
        }
        const errorMessage = `code: ${attachResult.errorCode}, type: ${attachResult.type}, reason: ${attachResult.reason}`;
        return new Error(errorMessage);
    }

    async detachShareView(userId: number): Promise<HTMLElement | HTMLElement[]> {
        logger.debug(`Detaching share view for user ${userId} via MeetingClient`);
        const element = await this.mediaStream.detachShareView(userId);
        return element as HTMLElement | HTMLElement[];
    }
    //#endregion

    //#region Event Listeners (Abstracted API)
    on<E extends MeetingClientEvent>(event: E, callback: (payload: MeetingClientEventPayload[E]) => void): void {
        const listeners = this._listeners.get(event) ?? new Set();
        listeners.add(callback);
        this._listeners.set(event, listeners);
    }

    off<E extends MeetingClientEvent>(event: E, callback: (payload: MeetingClientEventPayload[E]) => void): void {
        const listeners = this._listeners.get(event);
        if (!listeners) return;
        listeners.delete(callback);
        if (listeners.size === 0) {
            this._listeners.delete(event);
        }
    }

    private _emit<E extends MeetingClientEvent>(event: E, payload: MeetingClientEventPayload[E]) {
        const listeners = this._listeners.get(event);
        if (!listeners) return;
        listeners.forEach(cb => {
            try { cb(payload); } catch (err) { logger.error('Event callback error:', err); }
        });
    }
    //#endregion

}