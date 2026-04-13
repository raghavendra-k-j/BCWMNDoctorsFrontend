import { logger } from "@/core/utils/logger";
import { AttendeeRole } from "@/domain/appt/models/meeting-details";
import { makeObservable, observable, runInAction } from "mobx";
import { showMeetingOvertimeToast } from "../components/toast";
import { formatApptTime } from "../ui-utils";
import { createUserExitRequest } from "./call-exit-request-factory";
import { CallExitSource, InAppClosePolicy } from "./models";
import { formatDurationHuman, formatDurationMs } from "./meeting-timer-utils";
import type { CallRoomStore } from "./store";

/**
 * MeetingTimerStore handles the meeting elapsed time display and overtime detection.
 * Responsibilities:
 * - Track elapsed time since session started
 * - Compute remaining/overtime durations
 * - Trigger overtime toast for doctors (once)
 */
export class MeetingTimerStore {

    callRoomStore: CallRoomStore;

    currentTime: Date = new Date();

    private _timerInterval: ReturnType<typeof setInterval> | null = null;
    private _hasShownOvertimeToast: boolean = false;

    constructor({ callRoomStore }: { callRoomStore: CallRoomStore }) {
        this.callRoomStore = callRoomStore;

        makeObservable(this, {
            currentTime: observable.ref,
        });
    }

    //#region Core Data Accessors
    get sessionStartedAt(): Date {
        return this.callRoomStore.meetingToken.sessionStartedAt;
    }

    /** Scheduled duration in milliseconds, derived from durationInMinutes or (endsAt - startsAt) */
    get scheduledDurationMs(): number {
        const details = this.callRoomStore.meetingDetails;
        if (details.durationInMinutes != null && details.durationInMinutes > 0) {
            return details.durationInMinutes * 60 * 1000;
        }
        return details.endsAt.getTime() - details.startsAt.getTime();
    }
    //#endregion

    //#region Computed Properties
    get formattedCurrentTime(): string {
        return formatApptTime(this.currentTime);
    }

    /** True if session hasn't started yet (sessionStartedAt is in the future) */
    get isSessionPending(): boolean {
        return this.currentTime.getTime() < this.sessionStartedAt.getTime();
    }

    /** Milliseconds elapsed since session started */
    get elapsedMs(): number {
        return Math.max(0, this.currentTime.getTime() - this.sessionStartedAt.getTime());
    }

    /** Milliseconds remaining before scheduled duration ends (clamped to 0) */
    get remainingMs(): number {
        return Math.max(0, this.scheduledDurationMs - this.elapsedMs);
    }

    /** Whether the elapsed time exceeds the scheduled duration */
    get isOvertime(): boolean {
        return this.elapsedMs > this.scheduledDurationMs;
    }

    /** Milliseconds over the scheduled duration */
    get overtimeMs(): number {
        return Math.max(0, this.elapsedMs - this.scheduledDurationMs);
    }

    /** Formatted elapsed time as "MM:SS" or "HH:MM:SS" */
    get formattedElapsed(): string {
        return formatDurationMs(this.elapsedMs);
    }

    /** Formatted remaining time as "MM:SS" or "HH:MM:SS" */
    get formattedRemaining(): string {
        return formatDurationMs(this.remainingMs);
    }

    /** Formatted overtime as "MM:SS" or "HH:MM:SS" */
    get formattedOvertime(): string {
        return formatDurationMs(this.overtimeMs);
    }

    /** Human-readable scheduled duration (e.g., "30m", "1h 15m") */
    get formattedScheduledDuration(): string {
        return formatDurationHuman(this.scheduledDurationMs);
    }

    /** Session start time formatted for tooltip (e.g., "10:00 AM") */
    get formattedSessionStartTime(): string {
        return formatApptTime(this.sessionStartedAt);
    }
    //#endregion

    //#region Timer Management
    startMeetingTimer() {
        // Stop any existing timer
        this.stopMeetingTimer();

        // Initialize current time
        runInAction(() => {
            this.currentTime = new Date();
        });

        // Start interval to update every second
        this._timerInterval = setInterval(() => {
            runInAction(() => {
                this.currentTime = new Date();
            });
            this._checkOvertimeToast();
        }, 1000);

        logger.debug("Meeting timer started");
    }

    stopMeetingTimer() {
        if (this._timerInterval) {
            clearInterval(this._timerInterval);
            this._timerInterval = null;
        }
        logger.debug("Meeting timer stopped");
    }
    //#endregion

    //#region Overtime Toast
    private _checkOvertimeToast() {
        if (this._hasShownOvertimeToast) return;
        if (!this.isOvertime) return;

        // Only show for doctors
        const role = this.callRoomStore.localParticipant.role;
        if (role !== AttendeeRole.DOCTOR) return;

        this._hasShownOvertimeToast = true;

        showMeetingOvertimeToast(
            this.callRoomStore.t,
            this.formattedScheduledDuration,
            () => this.callRoomStore.requestCallExit(
                createUserExitRequest({
                    source: CallExitSource.CALL_ROOM_OVERTIME_TOAST,
                    shouldEndMeeting: true,
                    closePolicy: InAppClosePolicy.NEVER,
                })
            )
        );

        logger.debug("Overtime toast shown to doctor");
    }
    //#endregion
}
