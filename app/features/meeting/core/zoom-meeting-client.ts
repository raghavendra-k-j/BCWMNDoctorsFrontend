import { logger } from "@/core/utils/logger";
import ZoomVideo, { type ChatMessage, type Participant, type ParticipantPropertiesPayload, type VideoClient, type VideoPlayer, type VideoQuality } from "@zoom/videosdk";
import { isMobileCameraDeviceId } from "./media-devices";
import { ConnectionState, type IMeetingClient, type MeetingClientEventPayload } from "./meeting-client";
import { mapMeetingChatMessage, mapMeetingParticipant, mapMeetingParticipantPayload } from "./meeting-client-helper";
import {
    VideoQualityLevel,
    type JoinCallParams,
    type MeetingChatMessage,
    type MeetingParticipant,
} from "./modals";

export class ZoomMeetingClient implements IMeetingClient {

    private _isInitialized: boolean = false;
    private _zoomClient: typeof VideoClient | null = null;
    private _listeners: Map<keyof MeetingClientEventPayload, Set<Function>> = new Map();

    //#region Private Getters
    private get zoomClient(): typeof VideoClient {
        if (!this._zoomClient) {
            throw new Error("Zoom client is not initialized");
        }
        return this._zoomClient;
    }

    private get mediaStream() {
        return this.zoomClient.getMediaStream();
    }
    //#endregion


    //#region Private Helpers
    private _toZoomVideoQuality(quality: VideoQualityLevel): VideoQuality {
        switch (quality) {
            case VideoQualityLevel.LOW:
                return 0;    // 90P
            case VideoQualityLevel.MEDIUM:
                return 2;    // 360P
            case VideoQualityLevel.HIGH:
                return 3;    // 720P
            case VideoQualityLevel.HD:
                return 4;    // 1080P
            default:
                return 2;    // Default to 360P
        }
    }
    //#endregion


    //#region Lifecycle
    async initialize(): Promise<boolean> {
        if (this._isInitialized) {
            return true;
        }
        const zoomClient = ZoomVideo.createClient();
        await zoomClient.init("en-IN", "CDN", { patchJsMedia: true });
        this._zoomClient = zoomClient;
        this._setupZoomEventListeners();
        this._isInitialized = true;
        return true;
    }

    async join({ sessionId, userName, sesssionToken }: JoinCallParams): Promise<void> {
        await this.zoomClient.join(sessionId, sesssionToken, userName);
    }

    async leave({ end }: { end: boolean }): Promise<void> {
        await this.zoomClient.leave(end);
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

        // Chat events
        this._zoomClient.on('chat-on-message', (payload: ChatMessage) => {
            const message = mapMeetingChatMessage(payload);
            this._emit('chat-on-message', message);
        });

        // Audio events
        this._zoomClient.on('active-speaker', (payload: Array<{ userId: number }>) => {
            this._emit('active-speaker', payload);
        });

        // Connection events
        this._zoomClient.on('connection-change', (payload: { state: string; reason?: string; errorCode?: number }) => {
            this._emit('connection-change', {
                state: payload.state as ConnectionState,
                reason: payload.reason,
                errorCode: payload.errorCode,
            });
        });

        // Speaking while muted event
        this._zoomClient.on('speaking-while-muted', () => {
            this._emit('speaking-while-muted', undefined);
        });
    }
    //#endregion


    //#region Participants
    async getAllParticipants(): Promise<MeetingParticipant[]> {
        const participants = this.zoomClient.getAllUser();
        return participants.map(participant => mapMeetingParticipant(participant));
    }

    get currentParticipant(): MeetingParticipant | null {
        const participant = this.zoomClient.getCurrentUserInfo();
        return participant ? mapMeetingParticipant(participant) : null;
    }

    get requireCurrentParticipant(): MeetingParticipant {
        const participant = this.currentParticipant;
        if (!participant) {
            throw new Error("No current participant available");
        }
        return participant;
    }

    async removeParticipant(participantId: number): Promise<void> {
        logger.debug(`Removing user ${participantId} via ZoomMeetingClient`);
        await this.zoomClient.removeUser(participantId);
    }
    //#endregion


    //#region Audio
    async startAudio(): Promise<void> {
        logger.debug("Starting audio stream via ZoomMeetingClient");
        await this.mediaStream.startAudio();
    }

    async stopAudio(): Promise<void> {
        logger.debug("Stopping audio stream via ZoomMeetingClient");
        await this.mediaStream.stopAudio();
    }

    async muteAudio(): Promise<void> {
        logger.debug("Muting audio via ZoomMeetingClient");
        await this.mediaStream.muteAudio();
    }

    async unmuteAudio(): Promise<void> {
        logger.debug("Unmuting audio via ZoomMeetingClient");
        await this.mediaStream.unmuteAudio();
    }
    //#endregion


    //#region Video
    async startVideo(): Promise<void> {
        logger.debug("Starting video stream via ZoomMeetingClient");
        await this.mediaStream.startVideo();
    }

    async stopVideo(): Promise<void> {
        logger.debug("Stopping video stream via ZoomMeetingClient");
        await this.mediaStream.stopVideo();
    }

    async attachVideo(id: number, videoQuality: VideoQualityLevel): Promise<HTMLElement | Error> {
        logger.debug(`Attaching video for user ${id} via ZoomMeetingClient`);
        const zoomQuality = this._toZoomVideoQuality(videoQuality);
        const result = await this.mediaStream.attachVideo(id, zoomQuality);
        if (result instanceof HTMLElement) {
            return result as VideoPlayer;
        }
        const errorMessage = `code: ${result.errorCode}, type: ${result.type}, reason: ${result.reason}`;
        return new Error(errorMessage);
    }

    async detachVideo(id: number): Promise<void> {
        logger.debug(`Detaching video for user ${id} via ZoomMeetingClient`);
        await this.mediaStream.detachVideo(id);
    }
    //#endregion


    //#region Screen Share
    isScreenShareWithVideoElement(): boolean {
        return this.mediaStream.isStartShareScreenWithVideoElement();
    }

    async startScreenShare(element: HTMLCanvasElement | HTMLVideoElement): Promise<void> {
        logger.debug("Starting screen share via ZoomMeetingClient");
        await this.mediaStream.startShareScreen(element);
    }

    async stopScreenShare(): Promise<void> {
        logger.debug("Stopping screen share via ZoomMeetingClient");
        await this.mediaStream.stopShareScreen();
    }

    async attachShareView(userId: number): Promise<HTMLElement | Error> {
        logger.debug(`Attaching share view for user ${userId} via ZoomMeetingClient`);
        const attachResult = await this.mediaStream.attachShareView(userId);
        if (attachResult instanceof HTMLElement) {
            return attachResult as HTMLElement;
        }
        const errorMessage = `code: ${attachResult.errorCode}, type: ${attachResult.type}, reason: ${attachResult.reason}`;
        return new Error(errorMessage);
    }

    async detachShareView(userId: number): Promise<HTMLElement | HTMLElement[]> {
        logger.debug(`Detaching share view for user ${userId} via ZoomMeetingClient`);
        const element = await this.mediaStream.detachShareView(userId);
        return element as HTMLElement | HTMLElement[];
    }
    //#endregion


    //#region Device Switching
    async switchCamera(deviceId: string): Promise<void> {
        const isMobileCamera = isMobileCameraDeviceId(deviceId);
        if (isMobileCamera) {
            logger.debug(`Switching to mobile camera with facingMode: ${deviceId} via ZoomMeetingClient`);
        } else {
            logger.debug(`Switching camera to device ${deviceId} via ZoomMeetingClient`);
        }
        await this.mediaStream.switchCamera(deviceId);
    }

    async switchMicrophone(deviceId: string): Promise<void> {
        logger.debug(`Switching microphone to device ${deviceId} via ZoomMeetingClient`);
        await this.mediaStream.switchMicrophone(deviceId);
    }

    async switchSpeaker(deviceId: string): Promise<void> {
        logger.debug(`Switching speaker to device ${deviceId} via ZoomMeetingClient`);
        await this.mediaStream.switchSpeaker(deviceId);
    }
    //#endregion


    //#region Chat Feature
    async sendMessage(message: string): Promise<void> {
        logger.debug(`Sending message via ZoomMeetingClient: ${message}`);
        await this.zoomClient.getChatClient().sendToAll(message);
    }

    async getMessageHistory(): Promise<MeetingChatMessage[]> {
        logger.debug("Fetching message history via ZoomMeetingClient");
        const messages = this.zoomClient.getChatClient().getHistory();
        return messages.map(msg => mapMeetingChatMessage(msg));
    }

    //#region Event Listeners
    on<E extends keyof MeetingClientEventPayload>(event: E, callback: (payload: MeetingClientEventPayload[E]) => void): void {
        const listeners = this._listeners.get(event) ?? new Set();
        listeners.add(callback);
        this._listeners.set(event, listeners);
    }

    off<E extends keyof MeetingClientEventPayload>(event: E, callback: (payload: MeetingClientEventPayload[E]) => void): void {
        const listeners = this._listeners.get(event);
        if (!listeners) return;
        listeners.delete(callback);
        if (listeners.size === 0) {
            this._listeners.delete(event);
        }
    }

    private _emit<E extends keyof MeetingClientEventPayload>(event: E, payload: MeetingClientEventPayload[E]) {
        const listeners = this._listeners.get(event);
        if (!listeners) return;
        listeners.forEach(cb => {
            try { cb(payload); } catch (err) { logger.error('Event callback error:', err); }
        });
    }
    //#endregion

}
