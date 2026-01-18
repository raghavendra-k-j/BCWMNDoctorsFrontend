import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { AttendeeRole, type MeetingToken } from "@/domain/appt/models/meeting-details";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { CALL_SOUND_FILES, MEETING_CONST, TIMER_URGENT_THRESHOLD } from "../constants";
import type { MeetingClient } from "../core";
import { getActiveMeetingId, getCameraPref, getMicPref, saveActiveMeetingId, saveCameraPref, saveMicPref } from "../core/local-prefs";
import { type MeetingChatMessage, type MeetingParticipant } from "../core/modals";
import { MediaDeviceState, type LocalParticipant } from "../models";
import { MeetingStore } from "../store";
import { MeetingZoneStore } from "../zone-store";
import { MeetingEventsManager } from "./events-manager";
import { MiniPlayerStore } from "./mini-player-store";
import { OpenedCallPanel, type TimerState } from "./models";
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


export class CallRoomStore {

    meetingToken: MeetingToken;
    localParticipant: LocalParticipant;
    meetingClient: MeetingClient;

    meetingStore: MeetingStore;
    meetingZone: MeetingZoneStore;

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


    micState: MediaDeviceState = MediaDeviceState.OFF;
    videoState: MediaDeviceState = MediaDeviceState.OFF;
    micToggleState: DataState<void> = DataState.init();
    videoToggleState: DataState<void> = DataState.init();
    leaveState: DataState<void> = DataState.init();
    isAudioStreamStarted: boolean = false;
    isVideoStreamStarted: boolean = false;

    //#region Meeting Timer
    remainingSeconds: number = 0;
    isTimeExpired: boolean = false;
    isMeetingTimeEndedModalOpen: boolean = false;
    private _timerInterval: ReturnType<typeof setInterval> | null = null;
    private _hasShownTimeExpiredToast: boolean = false;
    //#endregion

    //#region Health Check Polling
    private _healthCheckInterval: ReturnType<typeof setInterval> | null = null;
    //#endregion

    //#region Alone Detection
    /** Timestamp when user became alone, null if not alone */
    private _aloneStartTime: number | null = null;
    /** Whether the warning modal has been shown for current alone period */
    private _aloneWarningShown: boolean = false;
    /** Whether the no participants warning modal is open */
    isNoParticipantsWarningModalOpen: boolean = false;
    //#endregion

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

            micState: observable.ref,
            videoState: observable.ref,
            micToggleState: observable.ref,
            videoToggleState: observable.ref,
            leaveState: observable.ref,

            remainingSeconds: observable,
            isTimeExpired: observable,
            isMeetingTimeEndedModalOpen: observable,

            isNoParticipantsWarningModalOpen: observable,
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


    get isCurrentParticipantHost() {
        return this.localParticipant.role === AttendeeRole.DOCTOR;
    }

    /**
     * Gets the profile picture URL for a participant by their userIdentity.
     */
    getProfilePictureUrl(userIdentity: string): string | null | undefined {
        return this.meetingStore.getProfilePictureUrl(userIdentity);
    }


    //#region Timer Computed Properties
    get remainingHours(): number {
        return Math.floor(Math.abs(this.remainingSeconds) / 3600);
    }

    get remainingMinutes(): number {
        return Math.floor((Math.abs(this.remainingSeconds) % 3600) / 60);
    }

    get remainingSecondsOnly(): number {
        return Math.abs(this.remainingSeconds) % 60;
    }

    get timerState(): TimerState {
        if (this.isTimeExpired) {
            return 'expired';
        }

        const urgentThresholdSeconds = TIMER_URGENT_THRESHOLD / 1000;
        if (this.remainingSeconds <= urgentThresholdSeconds && this.remainingSeconds > 0) {
            return 'warning';
        }

        return 'normal';
    }

    get formattedRemainingTime(): string {
        const isNegative = this.remainingSeconds < 0;
        const absSeconds = Math.abs(this.remainingSeconds);
        const hours = Math.floor(absSeconds / 3600);
        const minutes = Math.floor((absSeconds % 3600) / 60);
        const seconds = absSeconds % 60;
        const pad = (n: number) => n.toString().padStart(2, '0');
        const prefix = isNegative ? '+' : '';
        if (hours > 0) {
            return `${prefix}${hours}:${pad(minutes)}:${pad(seconds)}`;
        }
        return `${prefix}${minutes}:${pad(seconds)}`;
    }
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
                sesssionToken: this.meetingToken.token,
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
        this.startMeetingTimer();
        this.updateMicStateOnJoin();
        this.updateVideoStateOnJoin();
        
        // Generate unique browser session ID, store it, and start health check polling
        const browserSessionId = this.meetingStore.generateBrowserMeetingSessionId();
        saveActiveMeetingId(browserSessionId);
        this.startHealthCheckPolling();
        
        // Initialize alone detection (check if user joined alone)
        this.onParticipantCountChanged();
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


    //#region Toggle Microphone
    async maybeStartAudioStream() {
        logger.debug("Checking if audio stream needs to be started");
        if (this.meetingZone.isMicrophonePermissionGranted) {
            if (!this.isAudioStreamStarted) {
                await this.meetingClient.startAudio();
                this.isAudioStreamStarted = true;
            }
        }
    }

    async updateMicStateOnJoin() {
        logger.debug("Updating microphone state on join based on saved preferences");
        const micPref = getMicPref();
        if (micPref === true) {
            await this.toggleMic({ targetState: MediaDeviceState.ON });
        }
        else {
            await this.toggleMic({ targetState: MediaDeviceState.OFF });
        }
    }

    async toggleMic({ targetState }: { targetState?: MediaDeviceState } = {}) {
        if (!(await this.meetingZone.shouldContinueMicrophoneToggle())) {
            return;
        }
        if (this.micToggleState.isLoading) {
            logger.debug("Microphone toggle is already in progress, skipping duplicate request");
            return;
        }
        try {
            runInAction(() => {
                this.micToggleState = DataState.loading();
            });
            const currentMicState = this.micState;
            const targetMicState = targetState !== undefined ? targetState : (currentMicState === MediaDeviceState.ON ? MediaDeviceState.OFF : MediaDeviceState.ON);
            await this.maybeStartAudioStream();
            if (targetMicState === MediaDeviceState.ON) {
                await this.meetingClient.unmuteAudio();
            }
            else {
                await this.meetingClient.muteAudio();
            }
            runInAction(() => {
                this.micState = targetMicState;
                this.micToggleState = DataState.data(undefined);
                saveMicPref(targetMicState === MediaDeviceState.ON);
            });
        }
        catch (error) {
            logger.error("Failed to toggle microphone", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.micToggleState = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Toggle Video
    updateVideoStateOnJoin() {
        logger.debug("Updating video state on join based on saved preferences");
        const videoPref = getCameraPref();
        if (videoPref === true) {
            this.toggleVideo({ targetState: MediaDeviceState.ON });
        }
        else {
            this.toggleVideo({ targetState: MediaDeviceState.OFF });
        }
    }

    async toggleVideo({ targetState }: { targetState?: MediaDeviceState } = {}) {
        if (!(await this.meetingZone.shouldContinueCameraToggle())) {
            return;
        }
        if (this.videoToggleState.isLoading) {
            logger.debug("Video toggle is already in progress, skipping duplicate request");
            return;
        }
        try {
            runInAction(() => {
                this.videoToggleState = DataState.loading();
            });
            const currentVideoState = this.videoState;
            const targetVideoState = targetState !== undefined ? targetState : (currentVideoState === MediaDeviceState.ON ? MediaDeviceState.OFF : MediaDeviceState.ON);
            if (targetVideoState === MediaDeviceState.ON) {
                await this.meetingClient.startVideo();
            }
            else {
                await this.meetingClient.stopVideo();
            }
            runInAction(() => {
                this.videoState = targetVideoState;
                this.videoToggleState = DataState.data(undefined);
                saveCameraPref(targetVideoState === MediaDeviceState.ON);
            });
        }
        catch (error) {
            logger.error("Failed to toggle video", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.videoToggleState = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Device Switching
    async switchCamera(deviceId: string): Promise<void> {
        try {
            logger.debug(`Switching camera to device: ${deviceId}`);
            await this.meetingClient.switchCamera(deviceId);
            logger.debug("Camera switched successfully");
        }
        catch (error) {
            logger.error("Failed to switch camera", error);
            throw error;
        }
    }

    async switchMicrophone(deviceId: string): Promise<void> {
        try {
            logger.debug(`Switching microphone to device: ${deviceId}`);
            await this.meetingClient.switchMicrophone(deviceId);
            logger.debug("Microphone switched successfully");
        }
        catch (error) {
            logger.error("Failed to switch microphone", error);
            throw error;
        }
    }

    async switchSpeaker(deviceId: string): Promise<void> {
        try {
            logger.debug(`Switching speaker to device: ${deviceId}`);
            await this.meetingClient.switchSpeaker(deviceId);
            logger.debug("Speaker switched successfully");
        }
        catch (error) {
            logger.error("Failed to switch speaker", error);
            throw error;
        }
    }
    //#endregion


    //#region Meeting Timer
    private calculateRemainingSeconds(): number {
        const now = new Date();
        const endsAt = this.meetingDetails.endsAt;
        const diff = endsAt.getTime() - now.getTime();
        // Allow negative values to show extended time
        return Math.floor(diff / 1000);
    }

    startMeetingTimer() {
        // Stop any existing timer
        this.stopMeetingTimer();

        // Initialize remaining seconds
        runInAction(() => {
            this.remainingSeconds = this.calculateRemainingSeconds();
            this.isTimeExpired = this.remainingSeconds <= 0;
        });

        // If already expired on join, show toast immediately
        if (this.isTimeExpired) {
            this.onMeetingTimeExpired();
        }

        // Start interval to update every second
        this._timerInterval = setInterval(() => {
            runInAction(() => {
                this.remainingSeconds = this.calculateRemainingSeconds();

                if (this.remainingSeconds <= 0 && !this.isTimeExpired) {
                    this.isTimeExpired = true;
                    this.onMeetingTimeExpired();
                }
            });
        }, 1000);
    }

    stopMeetingTimer() {
        if (this._timerInterval) {
            clearInterval(this._timerInterval);
            this._timerInterval = null;
        }
    }

    private onMeetingTimeExpired() {
        // Only show toast for host
        if (!this.isCurrentParticipantHost) return;
        if (this._hasShownTimeExpiredToast) return;
        this._hasShownTimeExpiredToast = true;

        logger.info("Meeting time has expired");
        this.meetingZone.playSound(CALL_SOUND_FILES.MESSAGE_RECEIVED);

        runInAction(() => {
            this.isMeetingTimeEndedModalOpen = true;
        });
    }

    continueMeeting() {
        runInAction(() => {
            this.isMeetingTimeEndedModalOpen = false;
            // User chose to continue, reset the flag so they can be reminded again if needed (e.g. if extended)
            // Note: If time remains expired, the loop won't trigger this again immediately.
            this._hasShownTimeExpiredToast = false;
        });
    }
    //#endregion

    //#region Health Check Polling
    /**
     * Starts the health check polling interval.
     * Runs checks every HEALTH_CHECK_INTERVAL_MS to detect issues like joining from another session.
     */
    private startHealthCheckPolling() {
        this.stopHealthCheckPolling();
        
        logger.debug("Starting health check polling");
        this._healthCheckInterval = setInterval(() => {
            this.runHealthChecks();
        }, MEETING_CONST.CALL_ROOM_SYNC_INTERVAL);
    }

    /**
     * Stops the health check polling interval.
     */
    private stopHealthCheckPolling() {
        if (this._healthCheckInterval) {
            clearInterval(this._healthCheckInterval);
            this._healthCheckInterval = null;
        }
    }

    /**
     * Runs all health checks. Extensible pattern - add new checks here.
     */
    private runHealthChecks() {
        try {
            this.checkActiveMeetingId();
            this.checkAloneStatus();
        } catch (error) {
            logger.error("Error running health checks", error);
        }
    }

    /**
     * Checks if the active session ID in localStorage matches this tab's session.
     * If mismatch, it means user joined from another tab (localStorage was overwritten).
     */
    private checkActiveMeetingId() {
        const storedSessionId = getActiveMeetingId();
        const currentSessionId = this.meetingStore.browserMeetingSessionId;

        if (storedSessionId !== currentSessionId) {
            logger.info(`Session ID mismatch. Stored: ${storedSessionId}, Current: ${currentSessionId}. Ending meeting.`);
            this.endMeetingDueToAnotherSession();
        }
    }

    /**
     * Ends this tab's session because user joined from another device/tab.
     * Does NOT end the meeting for other participants - just leaves silently.
     */
    private async endMeetingDueToAnotherSession() {
        // Stop polling to prevent multiple triggers
        this.stopHealthCheckPolling();
        
        // Clear the browser session ID
        saveActiveMeetingId(null);

        // Leave the meeting silently (never end for others, regardless of role)
        try {
            await this.meetingClient.leave({ end: false });
        } catch (error) {
            logger.error("Error leaving meeting after another session detected", error);
        }

        // Navigate to post-call with the specific reason
        this.meetingZone.enterPostCall("joined_another_session");
    }
    //#endregion

    //#region Alone Detection
    /**
     * Checks if user has been alone for too long.
     * Shows warning at ALONE_WARNING_TIME, auto-leaves at ALONE_AUTO_LEAVE_TIME.
     */
    private checkAloneStatus() {
        const participantCount = this.participants.length;
        
        // If not alone, nothing to check
        if (participantCount > 1) {
            return;
        }
        
        // If alone but no start time, initialize it
        if (this._aloneStartTime === null) {
            this._aloneStartTime = Date.now();
            return;
        }
        
        const aloneTime = Date.now() - this._aloneStartTime;
        
        // Check for auto-leave
        if (aloneTime >= MEETING_CONST.ALONE_AUTO_LEAVE_TIME) {
            logger.info(`User alone for ${aloneTime}ms, auto-leaving meeting`);
            this.leaveNoParticipants();
            return;
        }
        
        // Check for warning
        if (aloneTime >= MEETING_CONST.ALONE_WARNING_TIME && !this._aloneWarningShown) {
            logger.info(`User alone for ${aloneTime}ms, showing warning`);
            runInAction(() => {
                this.isNoParticipantsWarningModalOpen = true;
                this._aloneWarningShown = true;
            });
        }
    }

    /**
     * Called when participant count changes (join/leave events).
     * Resets alone detection state if no longer alone.
     */
    onParticipantCountChanged() {
        const participantCount = this.participants.length;
        
        if (participantCount > 1) {
            // No longer alone - reset state
            this._aloneStartTime = null;
            this._aloneWarningShown = false;
            runInAction(() => {
                this.isNoParticipantsWarningModalOpen = false;
            });
        } else if (participantCount === 1 && this._aloneStartTime === null) {
            // Became alone - start tracking
            this._aloneStartTime = Date.now();
        }
    }

    /**
     * User clicked "Leave Meeting" in the no participants warning modal.
     */
    async leaveNoParticipants() {
        runInAction(() => {
            this.isNoParticipantsWarningModalOpen = false;
        });
        
        // Use leave() which handles host vs non-host logic
        await this.leave();
        
        // Navigate to post-call with the specific reason
        this.meetingZone.enterPostCall("no_participants");
    }

    /**
     * User clicked "Keep Waiting" in the no participants warning modal.
     */
    dismissNoParticipantsWarning() {
        runInAction(() => {
            this.isNoParticipantsWarningModalOpen = false;
        });
        // Timer continues, but warning won't show again until next alone period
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
        this.stopMeetingTimer();
        
        // Stop health check polling and clear meeting ID
        this.stopHealthCheckPolling();
        saveActiveMeetingId(null);
        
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