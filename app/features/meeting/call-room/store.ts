import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { leaveMeeting } from "@/domain/appt/services/meeting-service";
import { AttendeeRole, type MeetingToken } from "@/domain/appt/models/meeting-details";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { CALL_SOUND_FILES } from "../constants";
import type { MeetingClient } from "../core";
import type { LocalParticipant } from "../models";
import { MeetingStore } from "../store";
import { MeetingZoneStore } from "../zone-store";
import { CallLayoutStore } from "./call-layout-store";
import { ChatStore } from "./chat-store";
import { MeetingEventsManager } from "./events-manager";
import { MediaStore } from "./media-store";
import { MeetingHealthStore } from "./meeting-health-store";
import { MeetingTimerStore } from "./meeting-timer-store";
import { MiniPlayerStore } from "./mini-player-store";
import { OpenedCallPanel } from "./models";
import { ParticipantStore } from "./participant-store";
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
 * CallRoomStore is the orchestrator for the active meeting session.
 * 
 * It manages the lifecycle of the meeting (joining/leaving) and coordinates
 * between specialized child stores that handle specific functionality areas.
 * 
 * Child stores:
 * - ParticipantStore: participants list, current participant, active speakers, remove actions
 * - ChatStore: chat messages
 * - CallLayoutStore: UI panel state (which panel is open)
 * - MediaStore: mic/video toggle, device switching
 * - MeetingTimerStore: countdown timer, expiration
 * - MeetingHealthStore: alone detection, health polling
 * - SpotlightStore: pinning, screen sharing
 * - MiniPlayerStore: picture-in-picture mode
 * - MeetingEventsManager: event subscriptions
 */
export class CallRoomStore {

    meetingToken: MeetingToken;
    localParticipant: LocalParticipant;
    meetingClient: MeetingClient;

    meetingStore: MeetingStore;
    meetingZone: MeetingZoneStore;

    // Child Stores
    participantStore: ParticipantStore;
    chatStore: ChatStore;
    layoutStore: CallLayoutStore;
    mediaStore: MediaStore;
    timerStore: MeetingTimerStore;
    healthStore: MeetingHealthStore;
    miniPlayerStore: MiniPlayerStore;
    spotlightStore: SpotlightStore;
    eventsManager: MeetingEventsManager;

    // Lifecycle state
    clientSetupState: DataState<void> = DataState.init();
    joinStatus: DataState<void> = DataState.init();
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
        this.participantStore = new ParticipantStore({ callRoomStore: this });
        this.chatStore = new ChatStore({ callRoomStore: this });
        this.layoutStore = new CallLayoutStore();
        this.mediaStore = new MediaStore({ callRoomStore: this });
        this.timerStore = new MeetingTimerStore({ callRoomStore: this });
        this.healthStore = new MeetingHealthStore({ callRoomStore: this });
        this.miniPlayerStore = new MiniPlayerStore({ callRoomStore: this });
        this.spotlightStore = new SpotlightStore({ callRoomStore: this });
        this.eventsManager = new MeetingEventsManager({ callRoomStore: this });

        // Only observe high-level lifecycle state
        makeObservable(this, {
            clientSetupState: observable.ref,
            joinStatus: observable.ref,
            leaveState: observable.ref,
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

    get isCurrentParticipantHost() {
        return this.localParticipant.role === AttendeeRole.DOCTOR;
    }

    /**
     * Gets the profile picture URL for a participant by their userIdentity.
     */
    getProfilePictureUrl(userIdentity: string): string | null | undefined {
        return this.meetingStore.getProfilePictureUrl(userIdentity);
    }
    //#endregion


    //#region Delegated Getters - Participant Store (for backward compatibility)
    get currentParticipant() {
        return this.participantStore.currentParticipant!;
    }

    get currentParticipantId() {
        return this.participantStore.currentParticipantId;
    }

    get participants() {
        return this.participantStore.participants;
    }

    get visibleParticipants() {
        return this.participantStore.visibleParticipants;
    }

    get activeSpeakerIds() {
        return this.participantStore.activeSpeakerIds;
    }

    isActiveSpeaker(userId: number): boolean {
        return this.participantStore.isActiveSpeaker(userId);
    }

    updateActiveSpeakers(speakerIds: number[]) {
        return this.participantStore.updateActiveSpeakers(speakerIds);
    }

    syncParticipants() {
        return this.participantStore.syncParticipants();
    }
    //#endregion


    //#region Delegated Getters - Chat Store (for backward compatibility)
    get messages() {
        return this.chatStore.messages;
    }

    syncMessages() {
        return this.chatStore.syncMessages();
    }
    //#endregion


    //#region Delegated Getters - Layout Store (for backward compatibility)
    get openedPanel() {
        return this.layoutStore.openedPanel;
    }

    togglePanel(panel: OpenedCallPanel) {
        return this.layoutStore.togglePanel(panel);
    }
    //#endregion


    //#region Delegated Getters - Timer Store (for backward compatibility)
    get remainingSeconds() { return this.timerStore.remainingSeconds; }
    get remainingHours() { return this.timerStore.remainingHours; }
    get remainingMinutes() { return this.timerStore.remainingMinutes; }
    get remainingSecondsOnly() { return this.timerStore.remainingSecondsOnly; }
    get isTimeExpired() { return this.timerStore.isTimeExpired; }
    get isMeetingTimeEndedModalOpen() { return this.timerStore.isMeetingTimeEndedModalOpen; }
    get timerState() { return this.timerStore.timerState; }
    get formattedRemainingTime() { return this.timerStore.formattedRemainingTime; }
    //#endregion


    //#region Delegated Getters - Media Store (for backward compatibility)
    get micState() { return this.mediaStore.micState; }
    get videoState() { return this.mediaStore.videoState; }
    get micToggleState() { return this.mediaStore.micToggleState; }
    get videoToggleState() { return this.mediaStore.videoToggleState; }
    //#endregion


    //#region Delegated Getters - Health Store (for backward compatibility)
    get isNoParticipantsWarningModalOpen() { return this.healthStore.isNoParticipantsWarningModalOpen; }
    //#endregion


    //#region Delegated Getters - Participant Manage (for backward compatibility)
    get participantManageStore() {
        // Delegate to participantStore for backward compatibility
        // Components using participantManageStore will continue to work
        return this.participantStore;
    }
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
            // Set current participant in the participant store
            this.participantStore.setCurrentParticipant(this.meetingClient.requireCurrentParticipant);
            runInAction(() => {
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


    //#region On Join Successful
    async onJoinSuccessful() {
        // Add event listeners first
        this.eventsManager.addEventListeners();
        
        // Orchestrate the sub-stores to sync initial data
        await Promise.all([
            this.participantStore.syncParticipants(),
            this.chatStore.syncMessages(),
        ]);
        
        // Initialize spotlight and media state
        this.spotlightStore.syncExistingScreenShares();
        this.spotlightStore.tryAutoPin();
        this.mediaStore.updateMicStateOnJoin();
        this.mediaStore.updateVideoStateOnJoin();
        
        // Start timers and health checks
        this.timerStore.startMeetingTimer();
        this.healthStore.startHealthCheckPolling();
        
        // Initialize alone detection (check if user joined alone)
        this.healthStore.onParticipantCountChanged();
    }
    //#endregion


    //#region Delegated Methods - Media (for backward compatibility)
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
    //#endregion


    //#region Delegated Methods - Timer (for backward compatibility)
    continueMeeting() {
        return this.timerStore.continueMeeting();
    }
    //#endregion


    //#region Delegated Methods - Health (for backward compatibility)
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