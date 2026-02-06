import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { leaveMeeting } from "@/domain/appt/services/meeting-service";
import { AttendeeRole, type MeetingToken } from "@/domain/appt/models/meeting-details";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction, computed } from "mobx";
import { createContext, useContext } from "react";
import { CALL_SOUND_FILES } from "../constants";
import type { MeetingClient } from "../core";
import { type MeetingChatMessage, type MeetingParticipant } from "../core/modals";
import type { LocalParticipant } from "../models";
import { MeetingStore } from "../store";
import { MeetingZoneStore } from "../zone-store";
import { MeetingEventsManager } from "./events-manager";
import { MediaStore } from "./media-store";
import { MeetingHealthStore } from "./meeting-health-store";
import { MeetingTimerStore } from "./meeting-timer-store";
import { MiniPlayerStore } from "./mini-player-store";
import { OpenedCallPanel } from "./models";
import { ParticipantManageStore } from "./participants-manage-store";
import { SpotlightStore } from "./spotlight-store";

//#region Context and Hook
export const CallRoomContext = createContext<CallRoomStore | null>(null);
export const useCallRoomStore = () => {
    const store = useContext(CallRoomContext);
    if (!store) {
        throw new Error("useCallRoomStore must be used within a CallRoomContext.Provider");
    }
    return store;
}
//#endregion


/**
 * CallRoomStore orchestrates the active meeting session, managing client interactions, participants, and real-time events.
 * It handles core features like joining/leaving, media toggles, screen sharing, and health checks (e.g., connection status, timers).
 * 
 * Child stores handle specialized functionality:
 * - MediaStore: mic/video toggle, device switching
 * - MeetingTimerStore: countdown timer, expiration
 * - MeetingHealthStore: alone detection, health polling
 * - SpotlightStore: pinning, screen sharing
 * - MiniPlayerStore: picture-in-picture mode
 * - ParticipantManageStore: remove participants
 * - MeetingEventsManager: event subscriptions
 */
export class CallRoomStore {

    meetingToken: MeetingToken;
    localParticipant: LocalParticipant;
    meetingClient: MeetingClient;

    meetingStore: MeetingStore;
    meetingZone: MeetingZoneStore;

    // Child Stores
    mediaStore: MediaStore;
    timerStore: MeetingTimerStore;
    healthStore: MeetingHealthStore;
    miniPlayerStore: MiniPlayerStore;
    spotlightStore: SpotlightStore;
    participantManageStore: ParticipantManageStore;
    eventsManager: MeetingEventsManager;

    clientSetupState: DataState<void> = DataState.init();
    joinStatus: DataState<void> = DataState.init();

    openedPanel: OpenedCallPanel = OpenedCallPanel.NONE;

    _currentParticipant: MeetingParticipant | null = null;
    participants: MeetingParticipant[] = [];
    messages: MeetingChatMessage[] = [];
    activeSpeakerIds: Set<number> = new Set();

    leaveState: DataState<void> = DataState.init();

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
        this.mediaStore = new MediaStore({ callRoomStore: this });
        this.timerStore = new MeetingTimerStore({ callRoomStore: this });
        this.healthStore = new MeetingHealthStore({ callRoomStore: this });
        this.participantManageStore = new ParticipantManageStore({ callRoomStore: this });
        this.miniPlayerStore = new MiniPlayerStore({ callRoomStore: this });
        this.spotlightStore = new SpotlightStore({ callRoomStore: this });
        this.eventsManager = new MeetingEventsManager({ callRoomStore: this });

        makeObservable(this, {
            clientSetupState: observable.ref,
            joinStatus: observable.ref,

            openedPanel: observable.ref,

            _currentParticipant: observable.ref,
            participants: observable.shallow,
            messages: observable.shallow,
            activeSpeakerIds: observable.shallow,

            leaveState: observable.ref,

            visibleParticipants: computed,
        });
    }


    //#region Common Getters
    get t() {
        return this.meetingStore.t;
    }

    get meetingId() {
        return this.meetingStore.meetingDetails.apptId;
    }

    get meetingDetails() {
        return this.meetingStore.meetingDetails;
    }

    get currentParticipant() {
        return this._currentParticipant!;
    }

    get currentParticipantId() {
        return this.currentParticipant.id;
    }

    get visibleParticipants() {
        return this.participants.filter(p => !p.isInFailover);
    }


    get isCurrentParticipantHost() {
        return this.localParticipant.role === AttendeeRole.DOCTOR;
    }

    /**
     * Gets the profile picture URL for a participant by their userIdentity.
     */
    getProfilePictureUrl(userIdentity: string): string | null | undefined {
        return this.meetingStore.getProfilePictureUrl(userIdentity);
    }


    //#region Delegated Getters (for backward compatibility)
    // Timer getters
    get remainingSeconds() { return this.timerStore.remainingSeconds; }
    get remainingHours() { return this.timerStore.remainingHours; }
    get remainingMinutes() { return this.timerStore.remainingMinutes; }
    get remainingSecondsOnly() { return this.timerStore.remainingSecondsOnly; }
    get isTimeExpired() { return this.timerStore.isTimeExpired; }
    get isMeetingTimeEndedModalOpen() { return this.timerStore.isMeetingTimeEndedModalOpen; }
    get timerState() { return this.timerStore.timerState; }
    get formattedRemainingTime() { return this.timerStore.formattedRemainingTime; }

    // Media getters
    get micState() { return this.mediaStore.micState; }
    get videoState() { return this.mediaStore.videoState; }
    get micToggleState() { return this.mediaStore.micToggleState; }
    get videoToggleState() { return this.mediaStore.videoToggleState; }

    // Health getters
    get isNoParticipantsWarningModalOpen() { return this.healthStore.isNoParticipantsWarningModalOpen; }
    //#endregion

    //#endregion

    //#region Initialize Meeting Client
    async initMeetingClient() {
        try {
            logger.debug("Initializing meeting client");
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
    async join() {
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
            runInAction(() => {
                this._currentParticipant = this.meetingClient.requireCurrentParticipant;
                this.joinStatus = DataState.data(undefined);
            });
            logger.debug("Joined meeting successfully");
            this.onJoinSuccessful();
            this.meetingZone.playSound(CALL_SOUND_FILES.CALL_ENTER);
        }
        catch (error) {
            logger.error("Failed to join meeting", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.joinStatus = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Leave Meeting
    /**
     * Leaves the meeting.
     * @param options.shouldEndMeeting - If true, ends the meeting for all participants.
     *   Defaults to true for host (doctor), false for others.
     */
    async leave(options?: { shouldEndMeeting?: boolean }) {
        try {
            logger.debug("Leaving meeting...");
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


    //#region Toggle Panel
    togglePanel(panel: OpenedCallPanel) {
        runInAction(() => {
            if (this.openedPanel === panel) {
                this.openedPanel = OpenedCallPanel.NONE;
            }
            else {
                this.openedPanel = panel;
            }
        });
    }
    //#endregion


    //#region On Join Successful
    async onJoinSuccessful() {
        this.eventsManager.addEventListeners();
        await this.syncParticipants();
        await this.syncMessages();
        this.spotlightStore.syncExistingScreenShares();
        this.spotlightStore.tryAutoPin();
        this.timerStore.startMeetingTimer();
        this.mediaStore.updateMicStateOnJoin();
        this.mediaStore.updateVideoStateOnJoin();
        
        this.healthStore.startHealthCheckPolling();
        
        // Initialize alone detection (check if user joined alone)
        this.healthStore.onParticipantCountChanged();
    }
    //#endregion


    //#region Load Participants
    async syncParticipants() {
        try {
            logger.debug("Loading meeting participants...");
            const participants = await this.meetingClient.getAllParticipants();
            runInAction(() => {
                this.participants = participants;
            });
            logger.debug("Meeting participants loaded: " + participants.length);
        }
        catch (error) {
            logger.error("Failed to load meeting participants:", error);
            throw error;
        }
    }
    //#endregion

    //#region Sync Messages
    async syncMessages() {
        try {
            logger.debug("Loading meeting messages...");
            const messages = await this.meetingClient.getMessageHistory();
            runInAction(() => {
                this.messages = messages;
            });
            logger.debug("Meeting messages loaded: " + messages.length);
        }
        catch (error) {
            logger.error("Failed to load meeting messages:", error);
            throw error;
        }
    }
    //#endregion


    //#region Active Speaker
    updateActiveSpeakers(speakerIds: number[]) {
        runInAction(() => {
            this.activeSpeakerIds.clear();
            speakerIds.forEach(id => this.activeSpeakerIds.add(id));
        });
    }

    isActiveSpeaker(userId: number): boolean {
        return this.activeSpeakerIds.has(userId);
    }
    //#endregion


    //#region Delegated Methods (for backward compatibility)
    // Media methods
    toggleMic(options?: { targetState?: import("../models").MediaDeviceState }) {
        return this.mediaStore.toggleMic(options);
    }
    toggleVideo(options?: { targetState?: import("../models").MediaDeviceState }) {
        return this.mediaStore.toggleVideo(options);
    }
    switchCamera(deviceId: string) {
        return this.mediaStore.switchCamera(deviceId);
    }
    switchMicrophone(deviceId: string) {
        return this.mediaStore.switchMicrophone(deviceId);
    }
    switchSpeaker(deviceId: string) {
        return this.mediaStore.switchSpeaker(deviceId);
    }

    // Timer methods
    continueMeeting() {
        return this.timerStore.continueMeeting();
    }

    // Health methods
    onParticipantCountChanged() {
        return this.healthStore.onParticipantCountChanged();
    }
    leaveNoParticipants() {
        return this.healthStore.leaveNoParticipants();
    }
    dismissNoParticipantsWarning() {
        return this.healthStore.dismissNoParticipantsWarning();
    }
    //#endregion


    //#region Unmount / Cleanup
    /**
     * Called when the call room is being unmounted.
     * Stops all timers, removes event listeners, and cleans up resources.
     */
    unmount() {
        logger.debug("CallRoomStore unmounting - cleaning up resources");
        
        // Stop the meeting timer
        this.timerStore.stopMeetingTimer();
        
        // Stop health check polling and clear meeting ID
        this.healthStore.stopHealthCheckPolling();
        
        // Remove event listeners
        this.eventsManager.removeEventListeners();
        
        // Close mini player if open
        if (this.miniPlayerStore.isInPipMode) {
            this.miniPlayerStore.togglePip();
        }
        
        logger.debug("CallRoomStore cleanup completed");
    }
    //#endregion
}