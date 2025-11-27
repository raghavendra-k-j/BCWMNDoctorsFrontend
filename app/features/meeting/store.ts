import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { MeetingDetails } from "@/domain/appt/models/meeting-details";
import { getMeetingDetails } from "@/domain/appt/services/meeting-service";
import { DataState } from "@/ui/utils/data-state";
import { ConnectionState, VideoQuality, type ConnectionChangePayload, type NetworkQuality, type Participant, type VideoClient, type VideoPlayer } from "@zoom/videosdk";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { type MediaPermissionState } from "./media-permission-util";
import { PreSessionStore } from "./pre-session-store";
import { CurrentState, ZoomVideoSDK, type MeetingStartOptions } from "./types";

export type MeetingStoreProps = {
    startOptions: MeetingStartOptions;
};

export class MeetingStore {

    // Properties
    startOptions: MeetingStartOptions;

    // Current Screen State
    currentState: CurrentState = CurrentState.PRE_SESSION;

    // Media Device
    mediaDeviceLoadingState: DataState<void> = DataState.init();
    cameraPermissionState: MediaPermissionState | null = null;
    microphonePermissionState: MediaPermissionState | null = null;
    cameraList: MediaDeviceInfo[] = [];
    microphoneList: MediaDeviceInfo[] = [];
    speakerList: MediaDeviceInfo[] = [];

    // Sub Stores
    preSessionStore: PreSessionStore;

    // Session Properties
    participants: Participant[] = [];
    _currentParticipant: Participant | null = null;

    // Pinned Participant
    pinnedParticipantId: number | null = null;

    // MediaStates
    isAudioMuted: boolean = true;
    isVideoMuted: boolean = true;
    isSharingScreen: boolean = false;
    activeShareUserId: number | null = null;

    // PiP State
    pipWindow: Window | null = null;
    isPiPActive: boolean = false;

    // Zoom Client
    isZoomClientInitialized: boolean = false;
    zoomClient: typeof VideoClient | null = null;

    initLoadState: DataState<void> = DataState.init();
    _meetingDetails: MeetingDetails | null = null;
    joinState: DataState<void> = DataState.init();
    connectionState: ConnectionState | null = null;

    constructor(props: MeetingStoreProps) {
        // Initialize Properties
        this.startOptions = props.startOptions;
        this.currentState = CurrentState.PRE_SESSION;

        // Sub Stores
        this.preSessionStore = new PreSessionStore();

        makeObservable(this, {

            // Current State
            currentState: observable.ref,
            initLoadState: observable.ref,
            _meetingDetails: observable.ref,

            // Media Device
            mediaDeviceLoadingState: observable.ref,
            cameraPermissionState: observable.ref,
            microphonePermissionState: observable.ref,
            cameraList: observable.shallow,
            microphoneList: observable.shallow,
            speakerList: observable.shallow,

            // Session Properties
            joinState: observable.ref,
            connectionState: observable.ref,
            participants: observable.shallow,
            _currentParticipant: observable.ref,
            pinnedParticipantId: observable.ref,

            // PiP
            pipWindow: observable.ref,
            isPiPActive: observable.ref,

            currentParticipant: computed,
            pinnedParticipant: computed,
            unpinnedParticipants: computed,
            isAudioMuted: observable.ref,
            isVideoMuted: observable.ref,
            isSharingScreen: observable.ref,
            activeShareUserId: observable.ref,
        });
    }

    //region DOM Helper
    private getElement(id: string): HTMLElement | null {
        if (this.pipWindow && this.pipWindow.document) {
            const el = this.pipWindow.document.getElementById(id);
            if (el) return el;
        }
        return document.getElementById(id);
    }
    //endregion

    //region Zoom Client Intialization
    private async ensureZoomClientInitialized(): Promise<void> {
        if (this.isZoomClientInitialized) {
            return;
        }
        try {
            logger.debug("Initializing Zoom Video SDK Client");
            const zoomClient = ZoomVideoSDK.createClient();
            await zoomClient.init("en-IN", "CDN", { patchJsMedia: true });
            logger.debug("Zoom Video SDK Client initialized");
            this.zoomClient = zoomClient;
            this.zoomClient.on('connection-change', this.connectionChangeListener.bind(this));
            this.zoomClient.on('user-added', this.onUserAdded.bind(this));
            this.zoomClient.on('user-removed', this.onUserRemoved.bind(this));
            this.zoomClient.on('user-updated', this.onUserUpdated.bind(this));
            this.zoomClient.on('user-network-quality-change', this.onUserNetworkQualityChange.bind(this));
            this.zoomClient.on('speaking-while-muted', this.onSpeakingWhileMuted.bind(this));
            this.zoomClient.on('peer-video-state-change', this.onPeerVideoStateChange.bind(this));
            this.zoomClient.on('passively-stop-share', this.onPassivelyStopShare.bind(this));
            this.zoomClient.on('active-share-change', this.onActiveShareChange.bind(this));
            this.isZoomClientInitialized = true;
        }
        catch (error) {
            logger.error("Failed to initialize Zoom Video SDK Client", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.isZoomClientInitialized = false;
            });
            return;
        }
    }
    //endregion

    //region Common Getters
    get meetingDetails(): MeetingDetails {
        return this._meetingDetails!;
    }

    get currentParticipant(): Participant {
        return this._currentParticipant!;
    }

    get currentParticipantId(): number {
        return this.currentParticipant.userId;
    }

    //endregion

    //region Load Meeting Details
    async loadMeetingDetails() {
        try {
            logger.debug("Fetching meeting details for link:", this.startOptions.meetingLink);
            runInAction(() => {
                this.initLoadState = DataState.loading();
            });
            const meetingDetails = (await getMeetingDetails(this.startOptions.meetingLink)).getOrThrow();
            logger.debug("Fetched meeting details successfully", meetingDetails);
            runInAction(() => {
                this.initLoadState = DataState.data(undefined);
                this._meetingDetails = meetingDetails;
            });
        }
        catch (error) {
            logger.error("Failed to fetch meeting details", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initLoadState = DataState.error(appError);
            });
        }
    }
    //endregion



    //region Join Meeting
    async joinMeeting() {
        runInAction(() => {
            this.joinState = DataState.loading();
        });

        await this.ensureZoomClientInitialized();

        if (!this.zoomClient) return;
        const zoomClient = this.zoomClient;

        const { sessionId, userName, sessionToken } = this.meetingDetails;

        // Join Meeting Session
        let currentParticipant: Participant | null = null;
        try {
            logger.debug("Joining meeting session:", this.startOptions.meetingLink);
            await zoomClient.join(sessionId, sessionToken, userName,);
            logger.debug("Joined meeting session successfully");
            currentParticipant = zoomClient.getCurrentUserInfo();
        }
        catch (error) {
            logger.error("Failed to join meeting session", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.joinState = DataState.error(appError);
            });
            return;
        }
        runInAction(() => {
            this.joinState = DataState.data(undefined);
            this._currentParticipant = currentParticipant;
            this.currentState = CurrentState.IN_SESSION;
        });
        await this.loadParticipants();
    }
    //endregion

    //region Leave Meeting
    leaveMeeting({ endMeeting = false }: { endMeeting?: boolean } = {}) {
        if (!this.zoomClient) {
            logger.error("Zoom Client is not initialized. Cannot leave meeting.");
            return;
        }
        try {
            logger.debug("Leaving meeting. End meeting:", endMeeting);
            this.zoomClient.leave(endMeeting);
            runInAction(() => {
                this.currentState = CurrentState.POST_SESSION;
                this._currentParticipant = null;
                this.participants = [];
                this.isSharingScreen = false;
                this.activeShareUserId = null;
                if (this.pipWindow) {
                    this.pipWindow.close();
                    this.pipWindow = null;
                    this.isPiPActive = false;
                }
            });
            logger.debug("Left meeting successfully");
        }
        catch (error) {
            logger.error("Failed to leave meeting", error);
            return;
        }
    }
    //endregion


    //region Toggle Mic and Camera
    toggleMic() {
        if (!this.zoomClient) {
            logger.error("Zoom Client is not initialized. Cannot toggle mic.");
            return;
        }
        try {
            logger.debug("Toggling mic, Current state:", this.isAudioMuted ? "Muted" : "Unmuted");
            const mediaStream = this.zoomClient.getMediaStream();
            if (this.isAudioMuted) {
                mediaStream.startAudio();
            }
            else {
                mediaStream.stopAudio();
            }
            runInAction(() => {
                this.isAudioMuted = !this.isAudioMuted;
            });
            logger.debug("Toggled mic. New state:", this.isAudioMuted ? "Muted" : "Unmuted");
        }
        catch (error) {
            logger.error("Failed to toggle mic", error);
            return;
        }
    }

    toggleCamera() {
        if (!this.zoomClient) {
            logger.error("Zoom Client is not initialized. Cannot toggle camera.");
            return;
        }
        try {
            const mediaStream = this.zoomClient.getMediaStream();
            const resolvedIsMuted = mediaStream.isCapturingVideo();
            logger.debug("Resolved camera state from SDK:", resolvedIsMuted ? "Unmuted" : "Muted");
            if (resolvedIsMuted) {
                mediaStream.stopVideo();
            }
            else {
                mediaStream.startVideo({
                    hd: true,
                    originalRatio: true,
                });
            }
            runInAction(() => {
                this.isVideoMuted = resolvedIsMuted;
            });
            logger.debug("Toggled camera. New state:", this.isVideoMuted ? "Muted" : "Unmuted");
        }
        catch (error) {
            logger.error("Failed to toggle camera", error);
            return;
        }
    }
    //endregion

    //region Pin/Unpin Participant
    pinParticipant(participantId: number) {
        runInAction(() => {
            this.pinnedParticipantId = participantId;
        });
        logger.debug("Pinned participant:", participantId);
    }

    unpinParticipant() {
        runInAction(() => {
            this.pinnedParticipantId = null;
        });
        logger.debug("Unpinned participant");
    }

    togglePinParticipant(participantId: number) {
        if (this.pinnedParticipantId === participantId) {
            this.unpinParticipant();
        } else {
            this.pinParticipant(participantId);
        }
    }

    get pinnedParticipant(): Participant | null {
        if (this.pinnedParticipantId === null) return null;
        return this.participants.find(p => p.userId === this.pinnedParticipantId) ?? null;
    }

    get unpinnedParticipants(): Participant[] {
        if (this.pinnedParticipantId === null) return this.participants;
        return this.participants.filter(p => p.userId !== this.pinnedParticipantId);
    }
    //endregion

    async loadParticipants() {
        if (!this.zoomClient) {
            logger.error("Zoom Client is not initialized. Cannot load participants.");
            return;
        }
        const participants = this.zoomClient.getAllUser();
        runInAction(() => {
            this.participants = participants;
        });
        logger.debug("Loaded participants", { participantCount: participants });
        await this.setupVideoElements();
    }

    participantVideoElementId(participantId: number): string {
        return `participant-video-${participantId}`;
    }


    //region Setup Video Elements
    async setupVideoElements() {
        if (!this.zoomClient) {
            logger.error("Zoom Client is not initialized. Cannot setup video elements.");
            return;
        }
        const mediaStream = this.zoomClient.getMediaStream();
        for (const participant of this.participants) {
            const videoElement = this.getElement(this.participantVideoElementId(participant.userId));
            logger.debug(`Setting up video for participant ${participant.userId}, Video On: ${participant.bVideoOn}`);
            if (participant.bVideoOn) {
                logger.debug(`Attaching video for participant ${participant.userId}`);
                const player = await mediaStream.attachVideo(participant.userId, VideoQuality.Video_1080P);
                if (videoElement) {
                    videoElement.setHTMLUnsafe('');
                    videoElement.appendChild(player as VideoPlayer);
                }
            }
            else {
                logger.debug(`Detaching video for participant ${participant.userId}`);
                mediaStream.detachVideo(participant.userId);
            }
        }
    }
    //endregion


    //region Connection Change Event Listeners
    connectionChangeListener(payload: ConnectionChangePayload) {
        logger.debug("Connection state changed", payload);
        const { state, reason } = payload;
        runInAction(() => {
            this.connectionState = state;
        });
        if (state === ConnectionState.Connected) {
            logger.info("Connection established successfully");
        }
        else if (state === ConnectionState.Reconnecting) {
            logger.warn("Connection lost. Attempting to reconnect...", { reason });
        }
        else if (state === ConnectionState.Closed) {
            logger.info("Connection closed.", { reason });
        }
        else if (state === ConnectionState.Fail) {
            logger.error("Connection failed.", { reason });
        }
    }
    //endregion

    //region User Add/Removed/Updated Event Listeners
    onUserAdded(payload: any) {
        logger.info("User added event received", payload);
        this.loadParticipants();
    }

    onUserRemoved(payload: any) {
        logger.info("User removed event received", payload);
        this.loadParticipants();
    }

    onUserUpdated(payload: any) {
        logger.info("User updated event received", payload);
        this.loadParticipants();
    }

    onUserNetworkQualityChange(payload: NetworkQuality) {
        logger.debug("User network quality changed", payload);
    }

    onSpeakingWhileMuted() {
        logger.debug("Current participant is speaking while muted");
    }

    onPeerVideoStateChange(payload: { userId: number; action: 'Start' | 'Stop' }) {
        logger.info(`Peer video state change: User ${payload.userId} ${payload.action}`);
        this.loadParticipants();
    }
    //endregion

    //region Screen Share
    async startScreenShare() {
        if (!this.zoomClient) {
            logger.error("Zoom Client is not initialized. Cannot start screen share.");
            return;
        }

        runInAction(() => {
            this.isSharingScreen = true;
        });

        // Allow time for the video element to be rendered
        await new Promise(resolve => setTimeout(resolve, 200));

        try {
            logger.debug("Starting screen share");
            const mediaStream = this.zoomClient.getMediaStream();
            const video = this.getElement("share-video") as HTMLVideoElement;
            if (!video) {
                throw new Error("Share video element not found");
            }
            await mediaStream.startShareScreen(video);
            logger.debug("Started screen share successfully");
        } catch (error) {
            logger.error("Failed to start screen share", error);
            runInAction(() => {
                this.isSharingScreen = false;
            });
        }
    }

    async stopScreenShare() {
        if (!this.zoomClient) {
            logger.error("Zoom Client is not initialized. Cannot stop screen share.");
            return;
        }
        try {
            logger.debug("Stopping screen share");
            const mediaStream = this.zoomClient.getMediaStream();
            await mediaStream.stopShareScreen();
            runInAction(() => {
                this.isSharingScreen = false;
            });
            logger.debug("Stopped screen share successfully");
        } catch (error) {
            logger.error("Failed to stop screen share", error);
        }
    }

    toggleScreenShare() {
        if (this.isSharingScreen) {
            this.stopScreenShare();
        } else {
            this.startScreenShare();
        }
    }

    async attachShareView(userId: number, elementId: string) {
        if (!this.zoomClient) {
            logger.error("Zoom Client is not initialized. Cannot attach share view.");
            return;
        }
        try {
            logger.debug(`Attaching share view for user ${userId} to element ${elementId}`);
            const mediaStream = this.zoomClient.getMediaStream();
            const shareViewElement = this.getElement(elementId);
            if (shareViewElement) {
                const player = await mediaStream.startShareView(userId, shareViewElement);
                shareViewElement.setHTMLUnsafe('');
                shareViewElement.appendChild(player as VideoPlayer);
                logger.debug(`Attached share view for user ${userId}`);
            } else {
                logger.warn(`Element with ID ${elementId} not found for share view.`);
            }
        } catch (error) {
            logger.error(`Failed to attach share view for user ${userId}`, error);
        }
    }

    async detachShareView(userId: number) {
        if (!this.zoomClient) {
            logger.error("Zoom Client is not initialized. Cannot detach share view.");
            return;
        }
        try {
            logger.debug(`Detaching share view for user ${userId}`);
            const mediaStream = this.zoomClient.getMediaStream();
            await mediaStream.stopShareView(userId);
            logger.debug(`Detached share view for user ${userId}`);
        } catch (error) {
            logger.error(`Failed to detach share view for user ${userId}`, error);
        }
    }

    onPassivelyStopShare(payload: any) {
        logger.info("Passively stopped screen share", payload);
        runInAction(() => {
            this.isSharingScreen = false;
        });
    }

    onActiveShareChange(payload: { state: 'Active' | 'Inactive', userId: number }) {
        logger.info("Active share change", payload);
        runInAction(() => {
            if (payload.state === 'Active') {
                this.activeShareUserId = payload.userId;
            } else {
                this.activeShareUserId = null;
            }
        });
    }
    //endregion

    //region Picture-in-Picture
    async togglePiP() {
        if (this.isPiPActive && this.pipWindow) {
            this.pipWindow.close();
            return;
        }

        if (!('documentPictureInPicture' in window)) {
            logger.warn("Document Picture-in-Picture API is not supported. Falling back to standard PiP.");
            await this.toggleStandardPiP();
            return;
        }

        try {
            // @ts-ignore - Document PiP API
            const pipWindow = await window.documentPictureInPicture.requestWindow({
                width: 800,
                height: 600,
            });

            // Copy styles
            [...document.styleSheets].forEach((styleSheet) => {
                try {
                    const cssRules = [...styleSheet.cssRules].map((rule) => rule.cssText).join('');
                    const style = document.createElement('style');
                    style.textContent = cssRules;
                    pipWindow.document.head.appendChild(style);
                } catch (e) {
                    const link = document.createElement('link');
                    link.rel = 'stylesheet';
                    link.type = styleSheet.type;
                    link.media = styleSheet.media.toString();
                    link.href = styleSheet.href!;
                    pipWindow.document.head.appendChild(link);
                }
            });

            runInAction(() => {
                this.pipWindow = pipWindow;
                this.isPiPActive = true;
            });

            pipWindow.addEventListener('pagehide', () => {
                runInAction(() => {
                    this.pipWindow = null;
                    this.isPiPActive = false;
                });
            });

        } catch (error) {
            logger.error("Failed to open PiP window", error);
            // Fallback if requestWindow fails
            await this.toggleStandardPiP();
        }
    }

    async toggleStandardPiP() {
        try {
            if (document.pictureInPictureElement) {
                await document.exitPictureInPicture();
                return;
            }

            // Priority: Screen Share -> Pinned Participant -> Self
            let targetId = "";
            if (this.isSharingScreen) {
                targetId = "share-video";
            } else if (this.pinnedParticipantId) {
                targetId = this.participantVideoElementId(this.pinnedParticipantId);
            } else {
                // Default to self or first participant
                // Note: This is a simplification. Ideally we'd track the active speaker.
                targetId = this.participantVideoElementId(this.currentParticipantId);
            }

            const video = this.getElement(targetId);

            let videoElement: HTMLVideoElement | null = null;

            if (video instanceof HTMLVideoElement) {
                videoElement = video;
            } else if (video) {
                videoElement = video.querySelector('video');
            }

            if (videoElement && videoElement.readyState >= 1) {
                await videoElement.requestPictureInPicture();
            } else {
                logger.warn("No suitable video element found for standard PiP", { targetId });
            }
        } catch (error) {
            logger.error("Failed to toggle standard PiP", error);
        }
    }
    //endregion

}