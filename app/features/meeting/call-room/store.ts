import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { AttendeeRole, PresenceLocation, type MeetingToken } from "@/domain/appt/models/meeting-details";
import { leaveMeeting } from "@/domain/appt/services/meeting-service";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { CALL_SOUND_FILES } from "../constants";
import type { MeetingClient } from "../core";
import type { LocalParticipant } from "../models";
import { MeetingStore } from "../store";
import { MeetingZoneStore } from "../zone-store";
import { ChatStore } from "./chat-store";
import { MeetingEventsManager } from "./events-manager";
import { MediaStore } from "./media-store";
import { MeetingHealthStore } from "./meeting-health-store";
import { MiniPlayerStore } from "./mini-player-store";
import { OpenedCallPanel } from "./models";
import { ParticipantStore } from "./participant-store";
import { SpotlightStore } from "./spotlight-store";
import { MeetingTimerStore } from "./meeting-timer-store";

//#region Context and Hook
export const CallRoomContext = createContext<CallRoomStore | null>(null);
export const useCallRoomStore = () => {
    const store = useContext(CallRoomContext);
    if (!store) {
        throw new Error("useCallRoomStore must be used within a CallRoomContext.Provider");
    }
    return store;
}
/** Returns the CallRoomStore if inside CallRoomContext, or null otherwise. */
export const useOptionalCallRoomStore = () => useContext(CallRoomContext);
//#endregion


/**
 * CallRoomStore is the orchestrator for the active meeting session.
 */
export class CallRoomStore {

    // Core Dependencies
    meetingToken: MeetingToken;
    localParticipant: LocalParticipant;
    meetingClient: MeetingClient;

    // Parent Stores
    meetingStore: MeetingStore;
    meetingZone: MeetingZoneStore;

    // Child Stores
    participantStore: ParticipantStore;
    chatStore: ChatStore;
    mediaStore: MediaStore;
    healthStore: MeetingHealthStore;
    miniPlayerStore: MiniPlayerStore;
    spotlightStore: SpotlightStore;
    eventsManager: MeetingEventsManager;
    timerStore: MeetingTimerStore;

    // Init, Join and Leave States
    clientSetupState: DataState<void> = DataState.init();
    joinStatus: DataState<void> = DataState.init();
    leaveState: DataState<void> = DataState.init();

    // UI State
    openedPanel: OpenedCallPanel = OpenedCallPanel.NONE;

    // Minimization Bridge State (synced from InAppMeetingStore)
    isViewMinimized: boolean = false;

    /** Callback to restore the meeting window from minimized state. Set by view.tsx. */
    onMaximizeMeeting: (() => void) | null = null;

    constructor({ meetingToken, localParticipant, meetingClient, meetingStore, meetingZone }: {
        meetingToken: MeetingToken,
        localParticipant: LocalParticipant,
        meetingClient: MeetingClient,
        meetingStore: MeetingStore,
        meetingZone: MeetingZoneStore
    }) {
        this.meetingToken = meetingToken;
        this.localParticipant = localParticipant;
        this.meetingClient = meetingClient;
        this.meetingStore = meetingStore;
        this.meetingZone = meetingZone;

        // Initialize child stores
        this.participantStore = new ParticipantStore({ callRoomStore: this });
        this.chatStore = new ChatStore({ callRoomStore: this });
        this.mediaStore = new MediaStore({ callRoomStore: this });
        this.healthStore = new MeetingHealthStore({ callRoomStore: this });
        this.miniPlayerStore = new MiniPlayerStore({ callRoomStore: this });
        this.spotlightStore = new SpotlightStore({ callRoomStore: this });
        this.eventsManager = new MeetingEventsManager({ callRoomStore: this });
        this.timerStore = new MeetingTimerStore({ callRoomStore: this });

        // Only observe high-level lifecycle state
        makeObservable(this, {
            clientSetupState: observable.ref,
            joinStatus: observable.ref,
            leaveState: observable.ref,
            openedPanel: observable.ref,
            isViewMinimized: observable,
            setViewMinimized: action,
        });
    }


    //#region Common Getters
    get t() {
        return this.meetingStore.t;
    }

    get meetingDetails() {
        return this.meetingStore.meetingDetails;
    }
    //#endregion


    //#region View Minimized State
    setViewMinimized(value: boolean) {
        this.isViewMinimized = value;
    }
    //#endregion


    //#region Toggle Panel
    togglePanel(panel: OpenedCallPanel) {
        runInAction(() => {
            if (this.openedPanel === panel) {
                this.openedPanel = OpenedCallPanel.NONE;
            } else {
                this.openedPanel = panel;
            }
        });
    }
    //#endregion


    //#region Initialize Meeting Client
    async initMeetingClient() {
        logger.debug("Initializing meeting client");
        try {
            runInAction(() => {
                this.clientSetupState = DataState.loading();
            });
            await this.meetingClient.initialize();
            runInAction(() => {
                this.clientSetupState = DataState.data(undefined);
            });
            logger.debug("Meeting client initialized successfully");
        }
        catch (error) {
            logger.error("Failed to initialize meeting client", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.clientSetupState = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Join Meeting
    async joinMeeting() {
        try {
            logger.debug("Joining meeting");
            runInAction(() => {
                this.joinStatus = DataState.loading();
            });
            await this.meetingClient.join({
                sessionId: this.meetingToken.sessionId,
                sesssionToken: this.meetingToken.videoProviderToken,
                userName: this.localParticipant.name,
            });
            // Set current participant in the participant store
            this.participantStore.setCurrentParticipant(this.meetingClient.requireCurrentParticipant);
            runInAction(() => {
                this.joinStatus = DataState.data(undefined);
            });
            logger.debug("Joined meeting successfully");
            this.onJoinSuccessful();
            this.meetingZone.playSound(CALL_SOUND_FILES.CALL_ENTER);
            this.meetingZone.heartbeatStore.startHeartbeat({ location: PresenceLocation.IN_CALL, sessionToken: this.meetingToken.sessionToken });
        }
        catch (error) {
            logger.error("Failed to join meeting", error);
            const appError = this.parseFailedToJoinError(error);
            runInAction(() => {
                this.joinStatus = DataState.error(appError);
            });
        }
    }

    parseFailedToJoinError(error: any): AppError {
        if (error === null || typeof error !== 'object') {
            return toAppError(error);
        }
        const err = error as Record<string, unknown>;
        if (
            typeof err.type === 'string' &&
            typeof err.reason === 'string' &&
            typeof err.errorCode === 'number'
        ) {
            if (err.type === 'JOIN_MEETING_FAILED' && err.errorCode === 3009) {
                return new AppError({
                    message: this.t("meetingDetails.removedByHostCannotRejoin.title"),
                    description: this.t("meetingDetails.removedByHostCannotRejoin.description"),
                    allowRetry: false
                });
            }
            if (err.errorCode === 5012) {
                return new AppError({
                    message: this.t("meetingDetails.duplicateJoin.title"),
                    description: this.t("meetingDetails.duplicateJoin.description"),
                    allowRetry: false
                });
            }
            return toAppError(error);
        }
        return toAppError(error);
    }

    //#endregion


    //#region Leave Meeting
    async leave(options?: { shouldEndMeeting?: boolean }) {
        try {
            logger.debug("Leaving meeting...");

            // Exit PiP before leaving — ensures DOM is moved back to main window
            // before React unmounts CallRoomView on phase transition to POST_CALL
            if (this.miniPlayerStore.isInPipMode) {
                this.miniPlayerStore.togglePip();
            }

            runInAction(() => {
                this.leaveState = DataState.loading();
            });
            this.meetingZone.playSound(CALL_SOUND_FILES.CALL_END);

            // Determine if we should end the meeting
            // If explicitly provided, use that; otherwise default based on role
            const shouldEndMeeting = options?.shouldEndMeeting
                ?? (this.localParticipant.role === AttendeeRole.DOCTOR);

            logger.debug(`Leaving meeting (shouldEndMeeting: ${shouldEndMeeting})`);

            // Notify backend about leaving
            if (this.meetingToken.sessionToken) {
                leaveMeeting(this.meetingToken.sessionToken).catch(err => {
                    logger.error("Failed to notify backend about leaving meeting", err);
                });
            }

            await this.meetingClient.leave({ end: shouldEndMeeting });
            await new Promise(resolve => setTimeout(resolve, 500));
            logger.debug("Left meeting successfully");
            runInAction(() => {
                this.leaveState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("Failed to leave meeting", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.leaveState = DataState.error(appError);
            });
        }
    }
    //#endregion



    //#region On Join Successful
    async onJoinSuccessful() {
        // Add event listeners
        this.eventsManager.addEventListeners();

        // Sync initial data
        await Promise.all([
            this.participantStore.syncParticipants(),
            this.chatStore.syncMessages(),
        ]);

        // Sync Spotlight
        this.spotlightStore.syncExistingScreenShares();
        this.spotlightStore.tryAutoPin();

        // Sync Media States
        this.mediaStore.updateMicStateOnJoin();
        this.mediaStore.updateVideoStateOnJoin();

        // Sync Health
        this.healthStore.startHealthCheckPolling();

        // Start Timer
        this.timerStore.startMeetingTimer();
    }
    //#endregion


    //#region Unmount
    unmount() {
        logger.debug("CallRoomStore unmounting");

        // Stop health check polling and clear meeting ID
        this.healthStore.stopHealthCheckPolling();

        // Remove event listeners
        this.eventsManager.removeEventListeners();

        // Close mini player if open
        if (this.miniPlayerStore.isInPipMode) {
            this.miniPlayerStore.togglePip();
        }

        // Stop timer
        this.timerStore.stopMeetingTimer();
    }
    //#endregion
}