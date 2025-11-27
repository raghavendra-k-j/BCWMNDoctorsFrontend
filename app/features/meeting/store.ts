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

            currentParticipant: computed,
            pinnedParticipant: computed,
            unpinnedParticipants: computed,
            isAudioMuted: observable.ref,
            isVideoMuted: observable.ref,
        });
    }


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
                mediaStream.startVideo();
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
            const videoElement = document.getElementById(this.participantVideoElementId(participant.userId));
            logger.debug(`Setting up video for participant ${participant.userId}, Video On: ${participant.bVideoOn}`);
            if (participant.bVideoOn) {
                logger.debug(`Attaching video for participant ${participant.userId}`);
                const player = await mediaStream.attachVideo(participant.userId, VideoQuality.Video_90P);
                videoElement?.setHTMLUnsafe('');
                videoElement?.appendChild(player as VideoPlayer);
            }
            else {
                logger.debug(`Detaching video for participant ${participant.userId}`);
                mediaStream.detachVideo(participant.userId);
            }
        }
    }
    //endregion






    // {
    //   /**
    //    * Connection state.
    //    */
    //   state: ConnectionState;
    //   /**
    //    * Reason for the change.
    //    */
    //   reason?: ReconnectReason | ClosedReason;
    //   /**
    //    * If the reason is `JoinSubsession` or `MoveToSubsession`, this is the subsession name.
    //    */
    //   subsessionName?: string;
    //   /**
    //   * Error code if the state is 'Fail'
    //   */
    //   errorCode?:number; 
    // }


    // enum ConnectionState {
    //   /**
    //    * Connected.
    //    */
    //   Connected = 'Connected',
    //   /**
    //    * Reconnecting (usually occurs in failover).
    //    */
    //   Reconnecting = 'Reconnecting',
    //   /**
    //    * Closed.
    //    */
    //   Closed = 'Closed',
    //   /**
    //    * Failed.
    //    */
    //   Fail = 'Fail',
    // }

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

    // async loadParticipants() {
    //     if (!this.zoomClient) {
    //         logger.error("Zoom Client is not initialized. Cannot load participants.");
    //         return;
    //     }
    //     const participants = this.zoomClient.getAllUser();
    //     runInAction(() => {
    //         this.participants = participants;
    //     });
    //     for (const participant of participants) {
    //         const mediaStream = this.zoomClient.getMediaStream();
    //         const videoElement = document.getElementById(`participant-video-${participant.userId}`);
    //         logger.info(`Setting up video for participant ${participant.userId}, Video On: ${participant.bVideoOn}`);
    //         logger.info(`Video Element for participant ${participant.userId}:`);
    //         if (participant.bVideoOn) {
    //             logger.info(`Attaching video for participant ${participant.userId}`);
    //             const player = await mediaStream.attachVideo(participant.userId, VideoQuality.Video_90P);
    //             videoElement?.setHTMLUnsafe('');
    //             videoElement?.appendChild(player as VideoPlayer);
    //         } else {
    //             logger.info(`Detaching video for participant ${participant.userId}`);
    //             mediaStream.detachVideo(participant.userId);
    //         }
    //     }
    //     logger.info("Loaded participants", { participantCount: participants.length });
    // }


    // onPeerVideoStateChange(payload: { userId: number; action: 'Start' | 'Stop' }) {
    //     logger.info(`Peer video state change: User ${payload.userId} ${payload.action}`);
    //     // The React component's useEffect will handle video attachment/detachment
    //     // Just reload participants to update the UI state
    //     this.loadParticipants();
    // }

    // onUserAdded(payload: Array<{ userId: number }>) {
    //     logger.info("User added event received", { userCount: payload.length });
    //     payload.forEach((item) => {
    //         logger.info(`User ${item.userId} joined the session.`);
    //     });
    //     // Reload participants list
    //     this.loadParticipants();
    // }

    // onUserRemoved(payload: Array<{ userId: number }>) {
    //     logger.info("User removed event received", { userCount: payload.length });
    //     payload.forEach((item) => {
    //         logger.info(`User ${item.userId} left the session.`);
    //     });
    //     // Reload participants list
    //     this.loadParticipants();
    // }



    // onUserUpdated(payload: Array<{ userId: number }>) {
    //     logger.info("User updated event received", payload);
    //     payload.forEach((item) => {
    //         logger.info(`User ${item.userId} properties were updated.`);
    //     });
    //     this.loadParticipants();
    // }

    // setupRemoteVideoEventListeners() {
    //     if (!this.zoomClient) {
    //         logger.error("Zoom Client is not initialized. Cannot setup remote video event listeners.");
    //         return;
    //     }
    //     this.zoomClient.on('user-added', this.onUserAdded.bind(this));
    //     this.zoomClient.on('user-removed', this.onUserRemoved.bind(this));
    //     this.zoomClient.on('peer-video-state-change', this.onPeerVideoStateChange.bind(this));
    //     this.zoomClient.on('user-updated', this.onUserUpdated.bind(this));
    // }


    // async loadMediaDevices() {
    //     logger.info("Loading media devices");
    //     try {
    //         runInAction(() => {
    //             this.mediaDeviceLoadingState = DataState.loading();
    //         });
    //         const devices = await ZoomVideoSDK.getDevices(false);
    //         const cameraList = devices.filter(device => device.kind === 'videoinput');
    //         const micList = devices.filter(device => device.kind === 'audioinput');
    //         const speakerList = devices.filter(device => device.kind === 'audiooutput');
    //         runInAction(() => {
    //             this.cameraList = cameraList;
    //             this.microphoneList = micList;
    //             this.speakerList = speakerList;
    //             this.mediaDeviceLoadingState = DataState.data(undefined);
    //         });
    //         logger.info("Media devices loaded", { cameraCount: cameraList.length, micCount: micList.length, speakerCount: speakerList.length });
    //     }
    //     catch (error) {
    //         logger.error("Failed to load media devices", error);
    //         const appError = toAppError(error);
    //         runInAction(() => {
    //             this.mediaDeviceLoadingState = DataState.error(appError);
    //         });
    //     }
    // }


    // async updatePermissionStates() {
    //     logger.debug("Updating media permission states");
    //     const cameraPermission = await getCameraPermissionState();
    //     const microphonePermission = await getMicrophonePermission();
    //     runInAction(() => {
    //         this.cameraPermissionState = cameraPermission;
    //         this.microphonePermissionState = microphonePermission;
    //     });
    //     logger.debug("Media permission states updated", { cameraPermission, microphonePermission });
    // }


}