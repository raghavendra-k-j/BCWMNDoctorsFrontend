import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { MeetingDetails } from "@/domain/appt/models/meeting-details";
import { getMeetingDetails } from "@/domain/appt/services/meeting-service";
import { DataState } from "@/ui/utils/data-state";
import { computed, makeObservable, observable, runInAction } from "mobx";
import type { ActiveShareChangePayload, MeetingActiveSpeaker, MeetingClient, MeetingUser, MeetingUserPropertiesPayload, PeerStateChangePayload } from "./client/meeting-client";
import { MeetingMediaStore } from "./meeting-media-store";
import { MeetingScreenShareStore } from "./meeting-screen-share-store";
import { MeetingSessionStore } from "./meeting-session-store";
import { MeetingTimerStore } from "./meeting-timer-store";
import { CurrentMeetingState, MeetingOpendedPanel, type MeetingStartOptions } from "./types";

export type MeetingStoreProps = {
    startOptions: MeetingStartOptions;
    meetingClient: MeetingClient;
};

export class MeetingStore {
    // Properties
    startOptions: MeetingStartOptions;

    meetingClient: MeetingClient;
    isMeetingClientInitialized: boolean = false;


    mediaStore: MeetingMediaStore;
    sessionStore: MeetingSessionStore;
    screenShareStore: MeetingScreenShareStore;
    timerStore: MeetingTimerStore;

    // Session Properties
    meetingUsers: MeetingUser[] = [];
    _currentMeetingUser: MeetingUser | null = null;
    pinnedMeetingUserId: number | null = null;

    openedPanel: MeetingOpendedPanel = MeetingOpendedPanel.NONE;
    chatUnreadCount: number = 10;

    // Bound callbacks for meeting client events
    private _boundOnUsersJoined: ((users: MeetingUser[]) => void) | null = null;
    private _boundOnUsersLeft: ((users: MeetingUser[]) => void) | null = null;
    private _boundOnUserUpdated: ((users: MeetingUserPropertiesPayload[]) => void) | null = null;
    private _boundOnPassivelyStopShare: (() => void) | null = null;
    private _boundOnPeerShareStateChange: ((payload: PeerStateChangePayload) => void) | null = null;
    private _boundOnActiveShareChange: ((payload: ActiveShareChangePayload) => void) | null = null;
    private _boundOnActiveSpeakerChange: ((payload: MeetingActiveSpeaker[]) => void) | null = null;

    // States
    currentMeetingState: CurrentMeetingState = CurrentMeetingState.PRE_SESSION;


    initLoadState: DataState<void> = DataState.init();
    _meetingDetails: MeetingDetails | null = null;


    constructor(props: MeetingStoreProps) {
        // Initialize Properties
        this.startOptions = props.startOptions;
        this.meetingClient = props.meetingClient;

        // Initialize Sub-Stores
        this.mediaStore = new MeetingMediaStore({ parentStore: this });
        this.sessionStore = new MeetingSessionStore({ parentStore: this });
        this.screenShareStore = new MeetingScreenShareStore({ parentStore: this });
        this.timerStore = new MeetingTimerStore({ parentStore: this });

        makeObservable(this, {

            // Store Properties
            currentMeetingState: observable.ref,
            initLoadState: observable.ref,
            _meetingDetails: observable.ref,


            // Session Properties
            meetingUsers: observable.shallow,
            _currentMeetingUser: observable.ref,
            pinnedMeetingUserId: observable,
            chatUnreadCount: observable,
            openedPanel: observable,

            isChatPanelOpen: computed,
            isParticipantsPanelOpen: computed,
            isSettingsPanelOpen: computed,

            // Computed Properties
            meetingDetails: computed,
            pinnedMeetingUser: computed,
        });

        // Bind event handlers once and reuse the bound function references
        this._boundOnUsersJoined = this.sessionStore.onUsersJoined.bind(this.sessionStore);
        this._boundOnUsersLeft = this.sessionStore.onUsersLeft.bind(this.sessionStore);
        this._boundOnUserUpdated = this.sessionStore.onUsersUpdated.bind(this.sessionStore);
        this._boundOnPassivelyStopShare = this.screenShareStore.onPassiveStopScreenShare.bind(this.screenShareStore);
        this._boundOnPeerShareStateChange = this.screenShareStore.onPeerShareStateChange.bind(this.screenShareStore);
        this._boundOnActiveShareChange = this.screenShareStore.onActiveShareChange.bind(this.screenShareStore);
        this._boundOnActiveSpeakerChange = this.sessionStore.onActiveSpeakerChange.bind(this.sessionStore);
    }

    //region Common Getters
    get meetingDetails(): MeetingDetails {
        return this._meetingDetails!;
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




    // Meeting Client Event Listeners
    public addMeetingClientEventListeners() {
        if (this._boundOnUsersJoined) this.meetingClient.on("users-joined", this._boundOnUsersJoined);
        if (this._boundOnUsersLeft) this.meetingClient.on("users-left", this._boundOnUsersLeft);
        if (this._boundOnUserUpdated) this.meetingClient.on("users-updated", this._boundOnUserUpdated);
        if (this._boundOnPassivelyStopShare) this.meetingClient.on("passively-stop-share", this._boundOnPassivelyStopShare);
        if (this._boundOnPeerShareStateChange) this.meetingClient.on("peer-share-state-change", this._boundOnPeerShareStateChange);
        if (this._boundOnActiveShareChange) this.meetingClient.on("active-share-change", this._boundOnActiveShareChange);
        if (this._boundOnActiveSpeakerChange) this.meetingClient.on("active-speaker", this._boundOnActiveSpeakerChange);
    }

    public removeMeetingClientEventListeners() {
        if (this._boundOnUsersJoined) this.meetingClient.off("users-joined", this._boundOnUsersJoined);
        if (this._boundOnUsersLeft) this.meetingClient.off("users-left", this._boundOnUsersLeft);
        if (this._boundOnPassivelyStopShare) this.meetingClient.off("passively-stop-share", this._boundOnPassivelyStopShare);
        if (this._boundOnPeerShareStateChange) this.meetingClient.off("peer-share-state-change", this._boundOnPeerShareStateChange);
        if (this._boundOnActiveShareChange) this.meetingClient.off("active-share-change", this._boundOnActiveShareChange);
        if (this._boundOnActiveSpeakerChange) this.meetingClient.off("active-speaker", this._boundOnActiveSpeakerChange);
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

            // Start the timer after details are loaded
            this.timerStore.startTimer();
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



    participantVideoElementId(participantId: number): string {
        return `participant-video-${participantId}`;
    }

}