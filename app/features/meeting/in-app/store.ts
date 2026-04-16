/**
 * In-App Meeting Store
 *
 * Manages the state for the in-app meeting experience, including:
 * - Meeting lifecycle (join, close, display mode)
 * - Recommendation polling (active meeting and ongoing appointment detection)
 * - Filtering recommendations against the currently open call room
 *
 * The store polls two APIs in parallel every {@link MEETING_CONST.RECOMMENDATION_POLL_INTERVAL}:
 * 1. `getActiveMeeting()` — finds meetings left open (tab closed / not ended properly)
 * 2. `getOngoingAppointment()` — finds confirmed online appointments for the current time slot
 *
 * Recommendations are deduplicated (same apptId → active meeting priority) and filtered
 * (appointments the doctor is already in are excluded).
 */

import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { ActiveMeetingFetchPurpose } from "@/domain/appt/models/active-meeting-fetch-purpose";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { getApptDetails, getOngoingAppointment } from "@/domain/appt/services/apptmgmt-service";
import { getActiveMeeting } from "@/domain/appt/services/meeting-service";
import { ConsultationMode } from "@/domain/common/models/consulation-mode";
import { createUserExitRequest } from "@/features/meeting/call-room/call-exit-request-factory";
import { CallExitSource, InAppClosePolicy } from "@/features/meeting/call-room/models";
import { MEETING_CONST } from "@/features/meeting/constants";
import { CallPhase } from "@/features/meeting/models";
import { CallRoomStore } from "@/features/meeting/call-room/store";
import { dismissEndCallConfirmationToast } from "@/features/meeting/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { action, computed, makeObservable, observable, reaction, runInAction } from "mobx";


//#region Type Definitions

/** Display mode for the in-app meeting window */
export enum DisplayMode {
    MINIMIZED = "minimized",
    MAXIMIZED = "maximized",
}

/** Parameters required to join a meeting via the in-app call room */
export type JoinMeetingParams = {
    /** The meeting ID used as the room link (apptMeetingId) */
    meetingLink: string;
    /** The doctor's participant ID in the meeting */
    participantId: string;
    /** The doctor's password for the meeting room */
    password: string;
};

/**
 * Runtime state of a meeting in the in-app meeting store.
 *
 * - "closed": Meeting is not currently open in the in-app store
 * - "open": Meeting is open but not yet in the call room (pre-call state)
 * - "inProgress": Meeting is active in the call room with live participants
 */
export type InAppMeetingRuntimeState = "closed" | "open" | "inProgress";

//#endregion


//#region InAppMeetingStore

export class InAppMeetingStore {

    //#region Observable Fields

    /** Parameters for the currently active call room. `null` if no meeting is open. */
    joinParams: JoinMeetingParams | null = null;

    /** Current display mode of the floating meeting window */
    displayMode: DisplayMode = DisplayMode.MAXIMIZED;

    /** Whether the doctor has navigated to the patient profile during this session */
    hasNavigatedToPatientProfile: boolean = false;

    /**
     * Flag to indicate that minimize was triggered by user's explicit navigation click.
     * When true, the auto-navigate logic should skip navigation.
     */
    hasNavigationIntent: boolean = false;

    /** Loading/error state for the recommendation fetch */
    recommendationState: DataState<void> = DataState.init();

    /** Appointment with an active (unclosed) meeting session. `null` if none or filtered. */
    activeMeetingAppt: ApptDetails | null = null;

    /** Appointment scheduled for the current time slot. `null` if none or filtered. */
    ongoingAppt: ApptDetails | null = null;

    /** Current phase of the meeting call */
    callPhase: CallPhase | null = null;

    /** Reference to the active CallRoomStore. `null` if not in call. */
    callRoomStore: CallRoomStore | null = null;

    //#endregion

    /** Timer ID for the recommendation polling interval */
    private pollTimerId: ReturnType<typeof setInterval> | null = null;

    /** Tracks if the end call confirmation toast is currently active */
    private _isEndCallToastActive: boolean = false;

    /** Tracks if the doctor explicitly closed the meeting while in minimized mode */
    private _isExplicitDoctorClose: boolean = false;


    constructor() {
        makeObservable(this, {
            joinParams: observable,
            displayMode: observable,
            hasNavigatedToPatientProfile: observable,
            hasNavigationIntent: observable,
            isMinimized: computed,
            isMaximized: computed,
            isOpen: computed,
            minimize: action,
            maximize: action,
            toggleMaximize: action,
            close: action,
            joinMeeting: action,
            markNavigatedToPatientProfile: action,
            setNavigationIntent: action,
            setCallPhase: action,
            setCallRoomStore: action,
            leaveActiveCall: action,
            recommendationState: observable,
            activeMeetingAppt: observable.ref,
            ongoingAppt: observable.ref,
            callPhase: observable.ref,
            callRoomStore: observable.ref,
            hasAnyRecommendation: computed,
            isEndCallToastActive: computed,
            setEndCallToastActive: action,
            isExplicitDoctorClose: computed,
            setExplicitDoctorClose: action,
        });

        // Auto-dismiss end call toast when state changes
        // Dismisses toast when: window is maximized, meeting closes, call phase changes, or call ends
        reaction(
            () => ({
                displayMode: this.displayMode,
                callPhase: this.callPhase,
                isOpen: this.isOpen,
                hasCallRoomStore: !!this.callRoomStore,
            }),
            ({ displayMode, callPhase, isOpen, hasCallRoomStore }) => {
                if (this._isEndCallToastActive) {
                    const shouldDismiss = displayMode === DisplayMode.MAXIMIZED
                        || !isOpen
                        || callPhase !== CallPhase.CALL_ROOM
                        || !hasCallRoomStore;

                    if (shouldDismiss) {
                        dismissEndCallConfirmationToast();
                        this._isEndCallToastActive = false;
                    }
                }
            },
            { fireImmediately: false }
        );
    }


    //#region Lifecycle

    /** Initialize the store: fetch recommendations immediately and start polling */
    mount() {
        logger.debug("Mounting InApp Meeting Store");
        this.fetchRecommendations();
        this.startPolling();
    }

    /** Cleanup: stop polling timer */
    unmount() {
        logger.debug("Unmounting InApp Meeting Store");
        this.stopPolling();
    }

    /** Start periodic polling for recommendation updates */
    private startPolling() {
        this.stopPolling(); // Ensure no duplicate timers
        this.pollTimerId = setInterval(() => {
            this.fetchRecommendations();
        }, MEETING_CONST.RECOMMENDATION_POLL_INTERVAL);
        logger.debug("Started recommendation polling", { intervalMs: MEETING_CONST.RECOMMENDATION_POLL_INTERVAL });
    }

    /** Stop the polling timer and clean up */
    private stopPolling() {
        if (this.pollTimerId != null) {
            clearInterval(this.pollTimerId);
            this.pollTimerId = null;
            logger.debug("Stopped recommendation polling");
        }
    }

    //#endregion


    //#region Computed Properties

    /** Whether the meeting window is in minimized (floating) mode */
    get isMinimized() {
        return this.displayMode === DisplayMode.MINIMIZED;
    }

    /** Whether the meeting window is in full-screen mode */
    get isMaximized() {
        return this.displayMode === DisplayMode.MAXIMIZED;
    }

    /** Whether the call room is currently open (doctor is in a meeting) */
    get isOpen() {
        return !!this.joinParams;
    }

    /**
     * Gets the runtime state of a specific meeting.
     *
     * Use this to determine if a meeting is closed, open (pre-call), or in progress.
     * This is useful for appointment cards to show the correct action button state.
     */
    getMeetingRuntimeState(meetingId: string | null | undefined): InAppMeetingRuntimeState {
        if (!meetingId || this.joinParams?.meetingLink !== meetingId) {
            return "closed";
        }

        const isLiveNow =
            this.callPhase === CallPhase.CALL_ROOM
            && this.callRoomStore?.meetingZone.heartbeatStore.isLiveNow === true;

        return isLiveNow ? "inProgress" : "open";
    }

    /**
     * Checks if a different meeting is currently open in the in-app store.
     *
     * Use this to determine if the user needs to switch meetings before joining
     * a new one. Returns true only when a meeting is open AND it's different
     * from the target meeting.
     */
    isDifferentMeetingOpen(meetingId: string | null | undefined) {
        return this.isOpen
            && !!this.joinParams?.meetingLink
            && !!meetingId
            && this.joinParams.meetingLink !== meetingId;
    }

    /**
     * Whether there are any recommendations to display in the app bar indicator.
     * Returns `false` if both are `null` (none found, or all filtered out).
     */
    get hasAnyRecommendation() {
        return this.activeMeetingAppt != null || this.ongoingAppt != null;
    }

    /** Whether the end call confirmation toast is currently active */
    get isEndCallToastActive() {
        return this._isEndCallToastActive;
    }

    /** Set the end call confirmation toast active state */
    setEndCallToastActive(active: boolean) {
        this._isEndCallToastActive = active;
    }

    /** Whether the doctor explicitly closed the meeting while in minimized mode */
    get isExplicitDoctorClose() {
        return this._isExplicitDoctorClose;
    }

    /** Set the explicit doctor close flag */
    setExplicitDoctorClose(value: boolean) {
        this._isExplicitDoctorClose = value;
    }

    //#endregion


    //#region Meeting Lifecycle

    /**
     * Opens the call room with the given parameters.
     *
     * This sets the display mode to maximized (full screen) and resets any
     * previous call room state. Use this when switching to a new meeting.
     */
    joinMeeting({ meetingLink, participantId, password }: JoinMeetingParams) {
        logger.debug("Joining InApp Meeting");
        runInAction(() => {
            this.joinParams = { meetingLink, participantId, password };
            this.callPhase = null;
            this.callRoomStore = null;
            this.displayMode = DisplayMode.MAXIMIZED;
        });
    }

    /**
     * Closes the call room and resets all meeting state.
     *
     * This clears the join parameters, call phase, and call room store,
     * effectively resetting the in-app meeting to its initial state.
     * Use this when leaving a meeting or before switching to a new one.
     */
    close() {
        logger.debug("Closing InApp Meeting");
        runInAction(() => {
            this.joinParams = null;
            this.callPhase = null;
            this.callRoomStore = null;
            this.displayMode = DisplayMode.MAXIMIZED;
        });
    }

    /**
     * Extract doctor participant credentials from an appointment and join directly.
     * Finds the staff participant by `userType.isStaff`, then calls `joinMeeting()`.
     * @returns `true` if join was initiated, `false` if meeting details are missing
     */
    joinMeetingFromAppt(appt: ApptDetails): boolean {
        const meetingDetails = appt.meetingDetails;
        if (!meetingDetails) {
            logger.warn("No meeting details found for appointment", appt.apptId);
            return false;
        }

        // Find the staff participant (doctor) by userType
        const doctorParticipant = meetingDetails.participants.find(
            (p) => p.userType?.isStaff === true
        );
        if (!doctorParticipant || !doctorParticipant.password) {
            logger.warn("No doctor participant found for appointment", appt.apptId);
            return false;
        }

        this.joinMeeting({
            meetingLink: meetingDetails.apptMeetingId,
            participantId: doctorParticipant.meetingParticipantId,
            password: doctorParticipant.password,
        });
        return true;
    }

    //#endregion


    //#region Display Actions

    /** Switch the meeting window to minimized (floating picture-in-picture) mode */
    minimize() {
        logger.debug("Minimizing InApp Meeting");
        this.displayMode = DisplayMode.MINIMIZED;
    }

    /** Switch the meeting window to maximized (full screen) mode */
    maximize() {
        logger.debug("Maximizing InApp Meeting");
        this.displayMode = DisplayMode.MAXIMIZED;
    }

    /** Toggle between minimized and maximized display mode */
    toggleMaximize() {
        if (this.isMaximized) {
            this.minimize();
        } else {
            this.maximize();
        }
    }

    /** Mark that the doctor has navigated to the patient profile during this session */
    markNavigatedToPatientProfile() {
        this.hasNavigatedToPatientProfile = true;
    }

    /**
     * Mark that minimize was triggered by user's explicit navigation click.
     * This prevents the auto-navigate logic from triggering.
     * Used for general navigation (e.g., appointment details).
     */
    setNavigationIntent() {
        this.hasNavigationIntent = true;
    }

    /**
     * Mark that minimize was triggered by user's explicit patient navigation click.
     * This prevents the auto-navigate logic from triggering.
     * Also marks that patient profile navigation has been handled.
     */
    setPatientNavigationIntent() {
        this.hasNavigatedToPatientProfile = true;
        this.hasNavigationIntent = true;
    }

    /** Update the current call phase */
    setCallPhase(phase: CallPhase | null) {
        this.callPhase = phase;
    }

    /** Set the active CallRoomStore reference */
    setCallRoomStore(store: CallRoomStore | null) {
        this.callRoomStore = store;
    }

    /** Leave the active call if one exists (properly releases media tracks) */
    async leaveActiveCall() {
        if (this.callRoomStore) {
            await this.callRoomStore.requestCallExit(
                createUserExitRequest({
                    source: CallExitSource.IN_APP_STORE_EXIT,
                    shouldEndMeeting: this.callRoomStore.participantStore.isCurrentParticipantDoctor,
                    closePolicy: InAppClosePolicy.ALWAYS,
                })
            );
        }
    }

    //#endregion


    //#region Fetch Recommendations

    /**
     * Fetch active meeting and ongoing appointment data from the server.
     *
     * Processing pipeline:
     * 1. Fetch both APIs in parallel
     * 2. Resolve active meeting → its appointment details (only confirmed online appointments)
     * 3. Deduplicate: if both reference the same apptId, active meeting takes priority
     * 4. Filter: exclude appointments the doctor is currently in (call room open)
     * 5. Update observables
     */
    async fetchRecommendations() {
        try {
            logger.debug("Fetching meeting recommendations");

            // Step 1: Fetch both APIs in parallel
            const [activeMeetingRes, ongoingApptRes] = await Promise.all([
                getActiveMeeting(ActiveMeetingFetchPurpose.UNCLOSED_NOTIFICATION),
                getOngoingAppointment(),
            ]);

            let activeMeetingAppt: ApptDetails | null = null;
            let ongoingAppt: ApptDetails | null = null;

            // Step 2: Resolve active meeting → its full appointment details
            if (activeMeetingRes.isData()) {
                const activeMeeting = activeMeetingRes.getData();
                if (activeMeeting != null) {
                    logger.debug("Found Active Meeting", activeMeeting);
                    const apptRes = await getApptDetails(activeMeeting.apptId);
                    if (apptRes.isData()) {
                        const appt = apptRes.getData();
                        const isConfirmedOnline = ApptStatus.CONFIRMED === appt.status && ConsultationMode.ONLINE === appt.consultationMode;
                        if (isConfirmedOnline && !appt.isExpired) {
                            activeMeetingAppt = appt;
                        }
                    }
                }
            }

            // Step 3: Resolve ongoing appointment — only CONFIRMED + ONLINE, with deduplication
            if (ongoingApptRes.isData()) {
                const ongoingApptData = ongoingApptRes.getData();
                logger.debug("Found Ongoing Appointment", ongoingApptData);
                if (ongoingApptData != null) {
                    const isConfirmedOnline = ApptStatus.CONFIRMED === ongoingApptData.status && ConsultationMode.ONLINE === ongoingApptData.consultationMode;
                    // Only show if confirmed online, NOT expired, AND not same as active meeting (dedup)
                    if (isConfirmedOnline && !ongoingApptData.isExpired && (activeMeetingAppt == null || activeMeetingAppt.apptId !== ongoingApptData.apptId)) {
                        ongoingAppt = ongoingApptData;
                    }
                }
            }

            // Step 4: Filter out appointments the doctor is already in
            const currentMeetingId = this.joinParams?.meetingLink ?? null;
            if (currentMeetingId != null) {
                if (activeMeetingAppt?.meetingDetails?.apptMeetingId === currentMeetingId) {
                    logger.debug("Filtering active meeting — doctor is already in this meeting");
                    activeMeetingAppt = null;
                }
                if (ongoingAppt?.meetingDetails?.apptMeetingId === currentMeetingId) {
                    logger.debug("Filtering ongoing appt — doctor is already in this meeting");
                    ongoingAppt = null;
                }
            }

            // Step 5: Update observables
            runInAction(() => {
                this.recommendationState = DataState.data(undefined);
                this.activeMeetingAppt = activeMeetingAppt;
                this.ongoingAppt = ongoingAppt;
            });
        }
        catch (error) {
            logger.error("Error fetching meeting recommendations", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.recommendationState = DataState.error(appError);
            });
        }
    }

    //#endregion
}

//#endregion
