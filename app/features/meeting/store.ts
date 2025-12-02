import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { MeetingLinkType, type MeetingDetails } from "@/domain/appt/models/meeting-details";
import { getMeetingDetails } from "@/domain/appt/services/meeting-service";
import { DataState } from "@/ui/utils/data-state";
import { computed, makeObservable, observable, runInAction } from "mobx";
import type {
    ActiveScreenShareChangePayload,
    MeetingActiveSpeaker,
    MeetingClient,
    MeetingUser,
    MeetingUserPropertiesPayload,
    PeerScreenShareStateChangePayload
} from "./client/meeting-client";
import { MeetingMediaStore } from "./meeting-media-store";
import { MeetingScreenShareStore } from "./meeting-screen-share-store";
import { MeetingSessionStore } from "./meeting-session-store";
import { MeetingTimerStore } from "./meeting-timer-store";
import { CurrentMeetingState, MeetingOpendedPanel } from "./types";

export type MeetingStoreProps = {
    meetingLink: string;
    meetingClient: MeetingClient;
};

export class MeetingStore {
    // Input Props
    meetingLink: string;
    meetingClient: MeetingClient;

    currentMeetingState: CurrentMeetingState = CurrentMeetingState.PRE_SESSION;

    // Init Load State and Data
    initLoadState: DataState<void> = DataState.init();
    _meetingDetails: MeetingDetails | null = null;

    // Sub Stores
    mediaStore: MeetingMediaStore;
    sessionStore: MeetingSessionStore;
    screenShareStore: MeetingScreenShareStore;
    timerStore: MeetingTimerStore;

    // UI Properties
    openedPanel: MeetingOpendedPanel = MeetingOpendedPanel.NONE;
    chatUnreadCount: number = 0;

    // Event listeners registry
    private eventListeners = {
        'users-joined': null as ((users: MeetingUser[]) => void) | null,
        'users-left': null as ((users: MeetingUser[]) => void) | null,
        'users-updated': null as ((users: MeetingUserPropertiesPayload[]) => void) | null,
        'passively-stop-share': null as (() => void) | null,
        'peer-share-state-change': null as ((payload: PeerScreenShareStateChangePayload) => void) | null,
        'active-share-change': null as ((payload: ActiveScreenShareChangePayload) => void) | null,
        'active-speaker': null as ((payload: MeetingActiveSpeaker[]) => void) | null,
    };

    //#region Constructor
    constructor(props: MeetingStoreProps) {
        // Initialize Properties
        this.meetingLink = props.meetingLink;
        this.meetingClient = props.meetingClient;

        // Initialize Sub-Stores
        this.mediaStore = new MeetingMediaStore({ parentStore: this });
        this.sessionStore = new MeetingSessionStore({ parentStore: this });
        this.screenShareStore = new MeetingScreenShareStore({ parentStore: this });
        this.timerStore = new MeetingTimerStore({ parentStore: this });

        makeObservable(this, {
            currentMeetingState: observable.ref,
            initLoadState: observable.ref,
            _meetingDetails: observable.ref,
            chatUnreadCount: observable,
            openedPanel: observable,
            meetingDetails: computed,
        });

        // Bind all event handlers once
        this.initializeEventListeners();
    }
    //#endregion


    //#region Event Listeners
    private initializeEventListeners() {
        this.eventListeners['users-joined'] = this.sessionStore.onUsersJoined.bind(this.sessionStore);
        this.eventListeners['users-left'] = this.sessionStore.onUsersLeft.bind(this.sessionStore);
        this.eventListeners['users-updated'] = this.sessionStore.onUsersUpdated.bind(this.sessionStore);
        this.eventListeners['passively-stop-share'] = this.screenShareStore.onPassiveStopScreenShare.bind(this.screenShareStore);
        this.eventListeners['peer-share-state-change'] = this.screenShareStore.onPeerScreenShareStateChange.bind(this.screenShareStore);
        this.eventListeners['active-share-change'] = this.screenShareStore.onActiveScreenShareChange.bind(this.screenShareStore);
        this.eventListeners['active-speaker'] = this.sessionStore.updateActiveSpeakers.bind(this.sessionStore);
    }

    public addMeetingClientEventListeners() {
        Object.entries(this.eventListeners).forEach(([event, handler]) => {
            if (handler) {
                this.meetingClient.on(event as any, handler as any);
            }
        });
    }

    public removeMeetingClientEventListeners() {
        Object.entries(this.eventListeners).forEach(([event, handler]) => {
            if (handler) {
                this.meetingClient.off(event as any, handler as any);
            }
        });
    }
    //#endregion


    //#region Common Getters
    meetingUserVideoElementId(meetingUserId: number): string {
        return `meeting-user-video-${meetingUserId}`;
    }

    get meetingDetails(): MeetingDetails {
        return this._meetingDetails!;
    }

    get isCurrentUserParticipant(): boolean {
        return this.meetingDetails.linkType === MeetingLinkType.PARTICIPANT;
    }

    get isCurrentUserHost(): boolean {
        return this.meetingDetails.linkType === MeetingLinkType.HOST;
    }


    //#endregion


    //#region Load Meeting Details
    async loadMeetingDetails() {
        try {
            logger.debug("Loading meeting details");
            runInAction(() => {
                this.initLoadState = DataState.loading();
            });
            const meetingDetails = (await getMeetingDetails(this.meetingLink)).getOrThrow();
            runInAction(() => {
                this.initLoadState = DataState.data(undefined);
                this._meetingDetails = meetingDetails;
            });
            logger.debug("Meeting details loaded successfully");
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


    //#region UI Panel Toggling
    toggleSettings(): void {
        runInAction(() => {
            this.openedPanel = this.openedPanel === MeetingOpendedPanel.SETTINGS
                ? MeetingOpendedPanel.NONE
                : MeetingOpendedPanel.SETTINGS;
        });
    }

    toggleChat(): void {
        runInAction(() => {
            this.openedPanel = this.openedPanel === MeetingOpendedPanel.CHAT
                ? MeetingOpendedPanel.NONE
                : MeetingOpendedPanel.CHAT;
        });
    }

    toggleParticipants(): void {
        runInAction(() => {
            this.openedPanel = this.openedPanel === MeetingOpendedPanel.USERS
                ? MeetingOpendedPanel.NONE
                : MeetingOpendedPanel.USERS;
        });
    }
    //#endregion
}