import { logger } from "@/core/utils/logger";
import type { IMeetingClient, MeetingClientEvent, MeetingClientEventPayload } from "./meeting-client";
import {
    VideoQualityLevel,
    type JoinCallParams,
    type MeetingChatMessage,
    type MeetingParticipant,
} from "./modals";
import { v4 } from "uuid";

//#region Mock Data
const MOCK_VIDEO_URLS: string[] = [];

const MOCK_PARTICIPANT_NAMES: string[] = [
    "Dr. Alice Johnson",
    "Bob Smith",
    "Dr. Carol Williams",
    "David Brown",
];

function createMockParticipants(): MeetingParticipant[] {
    return MOCK_PARTICIPANT_NAMES.map((name, index) => ({
        id: index + 2, // Start from 2, as 1 is reserved for current user
        name,
        isVideoOn: true,
        isMicOn: index % 2 === 0, // Alternate mic status
        isScreenSharing: false,
        isInFailover: false,
    }));
}
//#endregion


export class MockMeetingClient implements IMeetingClient {







    private _isInitialized: boolean = false;
    private _isJoined: boolean = false;
    private _currentParticipant: MeetingParticipant | null = null;
    private _remoteParticipants: MeetingParticipant[] = [];
    private _listeners: Map<MeetingClientEvent, Set<Function>> = new Map();

    // Track video elements for cleanup
    private _videoElements: Map<number, HTMLVideoElement> = new Map();
    private _localStream: MediaStream | null = null;

    // Audio/Video state
    private _isAudioStarted: boolean = false;
    private _isAudioMuted: boolean = true;
    private _isVideoStarted: boolean = false;
    private _isScreenSharing: boolean = false;
    private _messages: MeetingChatMessage[] = [];

    // Active speaker simulation
    private _activeSpeakerTimer: ReturnType<typeof setInterval> | null = null;


    //#region Lifecycle
    async initialize(): Promise<boolean> {
        if (this._isInitialized) {
            return true;
        }
        logger.debug("[MockMeetingClient] Initializing mock client");
        // Simulate initialization delay
        await this._delay(500);
        this._isInitialized = true;
        return true;
    }

    async join({ sessionId, userName }: JoinCallParams): Promise<void> {
        logger.debug(`[MockMeetingClient] Joining session: ${sessionId} as ${userName}`);
        await this._delay(800);

        // Create current participant
        this._currentParticipant = {
            id: 1,
            name: userName,
            isVideoOn: false,
            isMicOn: false,
            isScreenSharing: false,
            isInFailover: false,
        };

        // Create mock remote participants
        this._remoteParticipants = createMockParticipants();
        this._isJoined = true;

        // Emit users-joined event for remote participants after a short delay
        await this._delay(300);
        this._emit('users-joined', this._remoteParticipants);

        // Start active speaker simulation
        this._startActiveSpeakerSimulation();

        logger.debug(`[MockMeetingClient] Joined with ${this._remoteParticipants.length} remote participants`);
    }

    async leave({ end }: { end: boolean }): Promise<void> {
        logger.debug(`[MockMeetingClient] Leaving session (end: ${end})`);

        // Stop active speaker simulation
        this._stopActiveSpeakerSimulation();

        // Cleanup video elements
        this._videoElements.forEach((video) => {
            video.pause();
            video.src = "";
            video.remove();
        });
        this._videoElements.clear();

        // Stop local stream
        if (this._localStream) {
            this._localStream.getTracks().forEach(track => track.stop());
            this._localStream = null;
        }

        // Emit users-left for all participants
        if (this._remoteParticipants.length > 0) {
            this._emit('users-left', [...this._remoteParticipants]);
        }

        this._currentParticipant = null;
        this._remoteParticipants = [];
        this._isJoined = false;
        this._isAudioStarted = false;
        this._isAudioMuted = true;
        this._isVideoStarted = false;
        this._isScreenSharing = false;
    }
    //#endregion


    //#region Participants
    async getAllParticipants(): Promise<MeetingParticipant[]> {
        const all: MeetingParticipant[] = [];
        if (this._currentParticipant) {
            all.push(this._currentParticipant);
        }
        all.push(...this._remoteParticipants);
        return all;
    }

    get currentParticipant(): MeetingParticipant | null {
        return this._currentParticipant;
    }

    get requireCurrentParticipant(): MeetingParticipant {
        if (!this._currentParticipant) {
            throw new Error("No current participant available");
        }
        return this._currentParticipant;
    }
    //#endregion


    //#region Audio
    async startAudio(): Promise<void> {
        logger.debug("[MockMeetingClient] Starting audio");
        await this._delay(200);
        this._isAudioStarted = true;
        this._isAudioMuted = false;
        this._updateCurrentParticipant({ isMicOn: true });
    }

    async stopAudio(): Promise<void> {
        logger.debug("[MockMeetingClient] Stopping audio");
        await this._delay(100);
        this._isAudioStarted = false;
        this._isAudioMuted = true;
        this._updateCurrentParticipant({ isMicOn: false });
    }

    async muteAudio(): Promise<void> {
        logger.debug("[MockMeetingClient] Muting audio");
        await this._delay(50);
        this._isAudioMuted = true;
        this._updateCurrentParticipant({ isMicOn: false });
    }

    async unmuteAudio(): Promise<void> {
        logger.debug("[MockMeetingClient] Unmuting audio");
        await this._delay(50);
        this._isAudioMuted = false;
        this._updateCurrentParticipant({ isMicOn: true });
    }
    //#endregion


    //#region Video
    async startVideo(): Promise<void> {
        logger.debug("[MockMeetingClient] Starting video");
        await this._delay(300);
        this._isVideoStarted = true;
        this._updateCurrentParticipant({ isVideoOn: true });
    }

    async stopVideo(): Promise<void> {
        logger.debug("[MockMeetingClient] Stopping video");

        // Stop local camera stream
        if (this._localStream) {
            this._localStream.getTracks().forEach(track => track.stop());
            this._localStream = null;
        }

        // Remove current user's video element
        const currentVideo = this._videoElements.get(this._currentParticipant?.id ?? 1);
        if (currentVideo) {
            currentVideo.pause();
            currentVideo.srcObject = null;
            currentVideo.remove();
            this._videoElements.delete(this._currentParticipant?.id ?? 1);
        }

        this._isVideoStarted = false;
        this._updateCurrentParticipant({ isVideoOn: false });
    }

    async attachVideo(id: number, _videoQuality: VideoQualityLevel): Promise<HTMLElement | Error> {
        logger.debug(`[MockMeetingClient] Attaching video for user ${id}`);

        const isCurrentUser = id === this._currentParticipant?.id;

        try {
            const video = document.createElement("video");
            video.autoplay = true;
            video.playsInline = true;
            video.muted = isCurrentUser; // Mute self to avoid feedback
            video.style.width = "100%";
            video.style.height = "100%";
            video.style.objectFit = "cover";

            if (isCurrentUser) {
                // Use real camera for current participant
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: false,
                });
                this._localStream = stream;
                video.srcObject = stream;
            } else {
                // Use sample video for remote participants
                const participantIndex = this._remoteParticipants.findIndex(p => p.id === id);
                const videoUrl = MOCK_VIDEO_URLS[participantIndex % MOCK_VIDEO_URLS.length];
                video.src = videoUrl;
                video.loop = true;
                video.crossOrigin = "anonymous";
            }

            await video.play();
            this._videoElements.set(id, video);

            return video;
        } catch (error) {
            const message = error instanceof Error ? error.message : "Failed to attach video";
            logger.error(`[MockMeetingClient] Error attaching video: ${message}`);
            return new Error(message);
        }
    }

    async detachVideo(id: number): Promise<void> {
        logger.debug(`[MockMeetingClient] Detaching video for user ${id}`);

        const video = this._videoElements.get(id);
        if (video) {
            video.pause();

            // If it's the current user, stop the camera stream
            if (id === this._currentParticipant?.id && this._localStream) {
                this._localStream.getTracks().forEach(track => track.stop());
                this._localStream = null;
                video.srcObject = null;
            } else {
                video.src = "";
            }

            video.remove();
            this._videoElements.delete(id);
        }
    }
    //#endregion


    //#region Screen Share
    isScreenShareWithVideoElement(): boolean {
        return true;
    }

    async startScreenShare(element: HTMLCanvasElement | HTMLVideoElement): Promise<void> {
        logger.debug("[MockMeetingClient] Starting screen share");

        try {
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: false,
            });

            if (element instanceof HTMLVideoElement) {
                element.srcObject = stream;
                await element.play();
            }

            this._isScreenSharing = true;
            this._updateCurrentParticipant({ isScreenSharing: true });

            // Listen for user stopping screen share via browser UI
            stream.getVideoTracks()[0].onended = () => {
                this._emit('passively-stop-share', undefined);
                this._isScreenSharing = false;
                this._updateCurrentParticipant({ isScreenSharing: false });
            };

            this._emit('active-share-change', {
                state: 'Active',
                userId: this._currentParticipant?.id ?? 1,
            });
        } catch (error) {
            logger.error("[MockMeetingClient] Failed to start screen share:", error);
            throw error;
        }
    }

    async stopScreenShare(): Promise<void> {
        logger.debug("[MockMeetingClient] Stopping screen share");
        this._isScreenSharing = false;
        this._updateCurrentParticipant({ isScreenSharing: false });

        this._emit('active-share-change', {
            state: 'Inactive',
            userId: this._currentParticipant?.id ?? 1,
        });
    }

    async attachShareView(userId: number): Promise<HTMLElement | Error> {
        logger.debug(`[MockMeetingClient] Attaching share view for user ${userId}`);

        try {
            const video = document.createElement("video");
            video.autoplay = true;
            video.playsInline = true;
            video.muted = true;
            video.style.width = "100%";
            video.style.height = "100%";
            video.style.objectFit = "contain";

            // For mock, use a sample video as screen share content
            const participantIndex = this._remoteParticipants.findIndex(p => p.id === userId);
            const videoUrl = MOCK_VIDEO_URLS[(participantIndex + 1) % MOCK_VIDEO_URLS.length];
            video.src = videoUrl;
            video.loop = true;
            video.crossOrigin = "anonymous";

            await video.play();
            return video;
        } catch (error) {
            const message = error instanceof Error ? error.message : "Failed to attach share view";
            return new Error(message);
        }
    }

    async detachShareView(userId: number): Promise<HTMLElement | HTMLElement[]> {
        logger.debug(`[MockMeetingClient] Detaching share view for user ${userId}`);
        // Return empty element since we don't track share views separately
        return document.createElement("div");
    }
    //#endregion


    //#region Event Listeners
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
            try {
                cb(payload);
            } catch (err) {
                logger.error('[MockMeetingClient] Event callback error:', err);
            }
        });
    }
    //#endregion


    //#region Private Helpers
    private _delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    private _startActiveSpeakerSimulation(): void {
        // Simulate active speaker every 2-5 seconds
        const getRandomInterval = () => Math.floor(Math.random() * 3000) + 2000;

        const scheduleNextSpeaker = () => {
            this._activeSpeakerTimer = setTimeout(() => {
                if (!this._isJoined || this._remoteParticipants.length === 0) return;

                // Randomly pick a participant (including current user sometimes)
                const allParticipants = this._currentParticipant
                    ? [this._currentParticipant, ...this._remoteParticipants]
                    : this._remoteParticipants;

                const randomIndex = Math.floor(Math.random() * allParticipants.length);
                const speaker = allParticipants[randomIndex];

                logger.debug(`[MockMeetingClient] Active speaker: ${speaker.name} (id: ${speaker.id})`);
                this._emit('active-speaker', [{ userId: speaker.id }]);

                // Schedule next speaker
                scheduleNextSpeaker();
            }, getRandomInterval());
        };

        scheduleNextSpeaker();
    }

    private _stopActiveSpeakerSimulation(): void {
        if (this._activeSpeakerTimer) {
            clearTimeout(this._activeSpeakerTimer);
            this._activeSpeakerTimer = null;
        }
    }

    private _updateCurrentParticipant(updates: Partial<MeetingParticipant>): void {
        if (!this._currentParticipant) return;

        this._currentParticipant = {
            ...this._currentParticipant,
            ...updates,
        };

        // Emit user-updated event
        this._emit('users-updated', [{
            id: this._currentParticipant.id,
            ...updates,
        }]);
    }
    //#endregion


    //#region Mock-specific Methods (for testing)
    /**
     * Simulate a remote participant joining
     */
    simulateUserJoin(participant: MeetingParticipant): void {
        this._remoteParticipants.push(participant);
        this._emit('users-joined', [participant]);
    }

    /**
     * Simulate a remote participant leaving
     */
    simulateUserLeave(userId: number): void {
        const index = this._remoteParticipants.findIndex(p => p.id === userId);
        if (index !== -1) {
            const [removed] = this._remoteParticipants.splice(index, 1);
            this._emit('users-left', [removed]);
        }
    }

    /**
     * Simulate a remote participant starting screen share
     */
    simulateRemoteScreenShare(userId: number): void {
        const participant = this._remoteParticipants.find(p => p.id === userId);
        if (participant) {
            participant.isScreenSharing = true;
            this._emit('peer-share-state-change', { action: 'Start', userId });
            this._emit('active-share-change', { state: 'Active', userId });
        }
    }

    /**
     * Simulate a remote participant stopping screen share
     */
    simulateRemoteScreenShareStop(userId: number): void {
        const participant = this._remoteParticipants.find(p => p.id === userId);
        if (participant) {
            participant.isScreenSharing = false;
            this._emit('peer-share-state-change', { action: 'Stop', userId });
            this._emit('active-share-change', { state: 'Inactive', userId });
        }
    }

    /**
     * Simulate active speaker change
     */
    simulateActiveSpeaker(userId: number): void {
        this._emit('active-speaker', [{ userId }]);
    }
    //#endregion



    removeParticipant(participantId: number): Promise<void> {
        this.simulateUserLeave(participantId);
        return Promise.resolve();
    }

    switchCamera(deviceId: string): Promise<void> {
        logger.debug(`[MockMeetingClient] Switching camera to device ${deviceId}`);
        return Promise.resolve();
    }

    switchMicrophone(deviceId: string): Promise<void> {
        logger.debug(`[MockMeetingClient] Switching microphone to device ${deviceId}`);
        return Promise.resolve();
    }

    switchSpeaker(deviceId: string): Promise<void> {
        logger.debug(`[MockMeetingClient] Switching speaker to device ${deviceId}`);
        return Promise.resolve();
    }


    /* 
    export type MeetingChatMessage = {
    id?: string;
    message: string;
    sender: {
        userId: number;
        name: string;
    };
    timestamp: number;
}
    */
    sendMessage(message: string): Promise<void> {
        const messageObj: MeetingChatMessage = {
            id: v4(),
            message,
            sender: {
                userId: this._currentParticipant!.id,
                name: this._currentParticipant!.name,
            },
            timestamp: Date.now(),
        };
        this._messages.push(messageObj);
        this._emit('chat-on-message', messageObj);
        return Promise.resolve();
    }

    getMessageHistory(): Promise<MeetingChatMessage[]> {
        return Promise.resolve(this._messages);
    }


}
