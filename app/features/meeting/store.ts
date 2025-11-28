import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { MeetingDetails } from "@/domain/appt/models/meeting-details";
import { getMeetingDetails } from "@/domain/appt/services/meeting-service";
import { DataState } from "@/ui/utils/data-state";
import { computed, makeObservable, observable, runInAction } from "mobx";
import type { ActiveShareChangePayload, MeetingClient, MeetingUser, PeerStateChangePayload } from "./client/meeting-client";
import { CurrentState, MeetingOpendedPanel, type MeetingStartOptions, type PiPState } from "./types";

export type MeetingStoreProps = {
    startOptions: MeetingStartOptions;
    meetingClient: MeetingClient;
};

export class MeetingStore {
    // Properties
    startOptions: MeetingStartOptions;

    meetingClient: MeetingClient;
    isMeetingClientInitialized: boolean = false;

    // Session Properties
    meetingUsers: MeetingUser[] = [];
    _currentMeetingUser: MeetingUser | null = null;
    pinnedMeetingUserId: number | null = null;
    isAudioMuted: boolean = true;
    isVideoMuted: boolean = true;

    isScreenSharing: boolean = false;
    activeShareUserId: number | null = null;

    pipState: PiPState = {
        pipWindow: null,
        isPiPActive: false,
    }
    openedPanel: MeetingOpendedPanel = MeetingOpendedPanel.NONE;
    chatUnreadCount: number = 0;

    // Bound callbacks for meeting client events
    private _boundOnUsersJoined: ((users: MeetingUser[]) => void) | null = null;
    private _boundOnUsersLeft: ((users: MeetingUser[]) => void) | null = null;
    private _boundOnPassivelyStopShare: (() => void) | null = null;
    private _boundOnPeerShareStateChange: ((payload: PeerStateChangePayload) => void) | null = null;
    private _boundOnActiveShareChange: ((payload: ActiveShareChangePayload) => void) | null = null;

    // States
    currentState: CurrentState = CurrentState.PRE_SESSION;


    initLoadState: DataState<void> = DataState.init();
    _meetingDetails: MeetingDetails | null = null;
    joinState: DataState<void> = DataState.init();

    constructor(props: MeetingStoreProps) {
        // Initialize Properties
        this.startOptions = props.startOptions;
        this.meetingClient = props.meetingClient;

        makeObservable(this, {

            // Store Properties
            currentState: observable.ref,
            initLoadState: observable.ref,
            _meetingDetails: observable.ref,


            // Session Properties
            joinState: observable.ref,
            meetingUsers: observable.shallow,
            _currentMeetingUser: observable.ref,
            pinnedMeetingUserId: observable,
            isAudioMuted: observable,
            isVideoMuted: observable,
            isScreenSharing: observable,
            activeShareUserId: observable,
            pipState: observable.ref,
            chatUnreadCount: observable,

            isChatPanelOpen: computed,
            isParticipantsPanelOpen: computed,
            isSettingsPanelOpen: computed,

            // Computed Properties
            meetingDetails: computed,
            currentMeetingUser: computed,
            currentMeetingUserId: computed,
            pinnedMeetingUser: computed,
        });

        // Bind event handlers once and reuse the bound function references
        this._boundOnUsersJoined = this.onUsersJoined.bind(this);
        this._boundOnUsersLeft = this.onUsersLeft.bind(this);
        this._boundOnPassivelyStopShare = this.onPassivelyStopShare.bind(this);
        this._boundOnPeerShareStateChange = this.onPeerShareStateChange.bind(this);
        this._boundOnActiveShareChange = this.onActiveShareChange.bind(this);
    }

    //region Common Getters
    get meetingDetails(): MeetingDetails {
        return this._meetingDetails!;
    }

    get currentMeetingUser(): MeetingUser {
        return this._currentMeetingUser!;
    }

    get currentMeetingUserId(): number {
        return this.currentMeetingUser.id;
    }

    get pinnedMeetingUser(): MeetingUser | null {
        if (this.pinnedMeetingUserId === null) return null;
        return this.meetingUsers.find(p => p.id === this.pinnedMeetingUserId) || null;
    }

    get isChatPanelOpen(): boolean {
        return this.openedPanel === MeetingOpendedPanel.CHAT;
    }

    get isParticipantsPanelOpen(): boolean {
        return this.openedPanel === MeetingOpendedPanel.USERS;
    }

    get isSettingsPanelOpen(): boolean {
        return this.openedPanel === MeetingOpendedPanel.SETTINGS;
    }

    //endregion

    //region Zoom Client Intialization
    private async ensureMeetingClientInitialized(): Promise<void> {
        if (this.isMeetingClientInitialized) return;
        try {
            logger.debug("Initializing Meeting Client");
            await this.meetingClient.initialize();
            logger.debug("Meeting Client initialized successfully");
            this.addMeetingClientEventListeners();
            this.isMeetingClientInitialized = true;
        }
        catch (error) {
            logger.error("Failed to initialize Meeting Client", error);
            return;
        }
    }
    //endregion


    // Meeting Client Event Listeners
    private addMeetingClientEventListeners() {
        if (this._boundOnUsersJoined) this.meetingClient.on("users-joined", this._boundOnUsersJoined);
        if (this._boundOnUsersLeft) this.meetingClient.on("users-left", this._boundOnUsersLeft);
        if (this._boundOnPassivelyStopShare) this.meetingClient.on("passively-stop-share", this._boundOnPassivelyStopShare);
        if (this._boundOnPeerShareStateChange) this.meetingClient.on("peer-share-state-change", this._boundOnPeerShareStateChange);
        if (this._boundOnActiveShareChange) this.meetingClient.on("active-share-change", this._boundOnActiveShareChange);
    }

    private removeMeetingClientEventListeners() {
        if (this._boundOnUsersJoined) this.meetingClient.off("users-joined", this._boundOnUsersJoined);
        if (this._boundOnUsersLeft) this.meetingClient.off("users-left", this._boundOnUsersLeft);
        if (this._boundOnPassivelyStopShare) this.meetingClient.off("passively-stop-share", this._boundOnPassivelyStopShare);
        if (this._boundOnPeerShareStateChange) this.meetingClient.off("peer-share-state-change", this._boundOnPeerShareStateChange);
        if (this._boundOnActiveShareChange) this.meetingClient.off("active-share-change", this._boundOnActiveShareChange);
    }
    //endregion

    //#region Load Meeting Details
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
    //#endregion



    //region Join Meeting
    async joinMeeting() {
        runInAction(() => {
            this.joinState = DataState.loading();
        });
        await this.ensureMeetingClientInitialized();
        try {
            logger.debug("Joining meeting session:", this.startOptions.meetingLink);
            await this.meetingClient.join({
                sessionId: this.meetingDetails.sessionId,
                sessionToken: this.meetingDetails.sessionToken,
                userName: this.meetingDetails.userName,
            });
            this._currentMeetingUser = await this.meetingClient.getCurrentUser();
            logger.debug("Joined meeting session successfully");
            this.loadMeetingUsers();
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
            this.currentState = CurrentState.IN_SESSION;
        });
    }
    //endregion

    //region Leave Meeting
    async leaveMeeting({ endMeeting = false }: { endMeeting?: boolean } = {}) {
        try {
            logger.debug("Leaving meeting. End meeting:", endMeeting);
            await this.meetingClient.leave({ endMeeting: endMeeting });
            runInAction(() => {
                this.currentState = CurrentState.POST_SESSION;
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
    async toggleMic() {
        try {
            logger.debug("Toggling mic, Current state:", this.isAudioMuted ? "Muted" : "Unmuted");
            const mediaStream = this.meetingClient.getMediaStream();
            if (this.isAudioMuted) {
                await mediaStream.startAudio();
            }
            else {
                await mediaStream.stopAudio();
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

    async toggleCamera() {
        // TODO: Toggling camera needs some delay to reflect the actual state from SDK
        try {
            const mediaStream = this.meetingClient.getMediaStream();
            logger.debug("Resolved camera state from SDK:", this.isVideoMuted ? "Muted" : "Unmuted");
            if (!this.isVideoMuted) {
                await mediaStream.stopVideo();
            }
            else {
                await mediaStream.startVideo();
            }
            runInAction(() => {
                this.isVideoMuted = !this.isVideoMuted;
            });
            logger.debug("Toggled camera. New state:", this.isVideoMuted ? "Muted" : "Unmuted");
        }
        catch (error) {
            logger.error("Failed to toggle camera", error);
            return;
        }
    }
    //endregion

    //#region Screen Share
    async toggleScreenShare(): Promise<void> {
        try {
            logger.debug("Toggling screen share, Current state:", this.isScreenSharing ? "Sharing" : "Not Sharing");
            if (this.isScreenSharing) {
                await this.meetingClient.stopScreenShare();
                runInAction(() => {
                    this.isScreenSharing = false;
                });
            }
            else {
                let screenShareElement: HTMLVideoElement | HTMLCanvasElement;
                if (this.meetingClient.isScreenSharingWithVideoElement()) {
                    screenShareElement = document.querySelector('#screen-share-content-video') as HTMLVideoElement;
                }
                else {
                    screenShareElement = document.querySelector('#screen-share-content-canvas') as HTMLCanvasElement;
                }
                if (!screenShareElement) {
                    logger.error("Screen share element not found");
                    return;
                }
                await this.meetingClient.startScreenShare(screenShareElement);
                runInAction(() => {
                    this.isScreenSharing = true;
                });
            }
            logger.debug("Toggled screen share. New state:", this.isScreenSharing ? "Sharing" : "Not Sharing");
        }
        catch (error) {
            logger.error("Failed to toggle screen share", error);
            return;
        }
    }

    //#endregion

    //#region PiP
    togglePiP(): void {
        logger.debug("Toggling PiP, Current state:", this.pipState.isPiPActive ? "Active" : "Inactive");
        if (this.pipState.isPiPActive) {
            runInAction(() => {
                this.pipState = {
                    pipWindow: null,
                    isPiPActive: false,
                };
            });
        }
        else {
            runInAction(() => {
                this.pipState = {
                    pipWindow: null,
                    isPiPActive: true,
                }
            });
        }
        logger.debug("Toggled PiP. New state:", this.pipState.isPiPActive ? "Active" : "Inactive");
    }
    //#endregion

    toggleSettings(): void {
        logger.debug("Toggling settings panel, Current state:", this.isSettingsPanelOpen ? "Open" : "Closed");
        runInAction(() => {
            this.openedPanel = this.isSettingsPanelOpen ? MeetingOpendedPanel.NONE : MeetingOpendedPanel.SETTINGS;
        });
        logger.debug("Toggled settings panel. New state:", this.isSettingsPanelOpen ? "Open" : "Closed");
    }


    //#region Toggle Chat
    toggleChat(): void {
        logger.debug("Toggling chat panel, Current state:", this.isChatPanelOpen ? "Open" : "Closed");
        runInAction(() => {
            this.openedPanel = this.isChatPanelOpen ? MeetingOpendedPanel.NONE : MeetingOpendedPanel.CHAT;
        });
        logger.debug("Toggled chat panel. New state:", this.isChatPanelOpen ? "Open" : "Closed");
    }
    //#endregion

    //#region Toggle Participants
    toggleParticipants(): void {
        logger.debug("Toggling participants panel, Current state:", this.isParticipantsPanelOpen ? "Open" : "Closed");
        runInAction(() => {
            this.openedPanel = this.isParticipantsPanelOpen ? MeetingOpendedPanel.NONE : MeetingOpendedPanel.USERS;
        });
        logger.debug("Toggled participants panel. New state:", this.isParticipantsPanelOpen ? "Open" : "Closed");
    }
    //#endregion

    //region Pin/Unpin Meeting User
    setPinnedParticipantId(meetingUserId: number | null) {
        runInAction(() => {
            this.pinnedMeetingUserId = meetingUserId;
        });
        logger.debug("Set pinned meeting user ID:", meetingUserId);
    }
    //endregion

    async loadMeetingUsers() {
        const meetingUsers = await this.meetingClient.getAllUsers();
        runInAction(() => {
            this.meetingUsers = meetingUsers;
        });
        logger.debug("Loaded meeting users successfully", meetingUsers);
    }

    participantVideoElementId(participantId: number): string {
        return `participant-video-${participantId}`;
    }

    //#region User Add/Removed Event Listeners
    onUsersJoined(users: Array<MeetingUser>) {
        logger.debug("Users joined event received", users);
        this.loadMeetingUsers();
    }

    onUsersLeft(users: Array<MeetingUser>) {
        logger.debug("Users left event received", users);
        this.loadMeetingUsers();
    }

    onPassivelyStopShare() {
        logger.debug("Passively stop share event received");
        runInAction(() => {
            this.isScreenSharing = false;
        });
    }
    //#endregion



    // Handle when someone starts sharing
    async onPeerShareStateChange(payload: PeerStateChangePayload) {
        logger.debug("Peer share state change", payload);
        const { action, userId } = payload;
        if (action === "Start") {
            // Someone started sharing
            await this.attachOtherUserShare(userId);
        } else if (action === "Stop") {
            // Someone stopped sharing
            await this.detachOtherUserShare(userId);
        }
    }

    // Handle active share changes (when you join late)
    async onActiveShareChange(payload: ActiveShareChangePayload) {
        logger.debug("Active share change", payload);
        const { state, userId } = payload;

        if (state === "Active" && this.activeShareUserId !== userId) {
            // Detach previous share if exists
            if (this.activeShareUserId !== null) {
                await this.detachOtherUserShare(this.activeShareUserId);
            }

            // Attach new active share
            await this.attachOtherUserShare(userId);
            runInAction(() => {
                this.activeShareUserId = userId;
            });
        } else if (state === "Inactive") {
            await this.detachOtherUserShare(userId);
            runInAction(() => {
                this.activeShareUserId = null;
            });
        }
    }

    // Helper: Attach other user's share view
    private async attachOtherUserShare(userId: number) {
        try {
            const container = document.querySelector('.share-view-container');
            if (!container) {
                logger.error("Share view container not found");
                return;
            }

            const element = await this.meetingClient.attachShareView(userId);
            container.appendChild(element);
            logger.debug(`Attached share view for user ${userId}`);
        } catch (error) {
            logger.error(`Failed to attach share view for user ${userId}`, error);
        }
    }

    // Helper: Detach other user's share view
    private async detachOtherUserShare(userId: number) {
        try {
            const element = await this.meetingClient.detachShareView(userId);

            if (Array.isArray(element)) {
                element.forEach(el => el.remove());
            } else {
                element.remove();
            }
            logger.debug(`Detached share view for user ${userId}`);
        } catch (error) {
            logger.error(`Failed to detach share view for user ${userId}`, error);
        }
    }


    async loadExistingScreenShares() {
        const users = await this.meetingClient.getAllUsers();
        for (const user of users) {
            if (user.sharerOn && user.id !== this.currentMeetingUserId) {
                await this.attachOtherUserShare(user.id);
            }
        }
    }


}