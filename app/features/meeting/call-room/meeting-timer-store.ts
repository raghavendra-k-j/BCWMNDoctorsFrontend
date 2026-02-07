import { logger } from "@/core/utils/logger";
import { makeObservable, observable, runInAction } from "mobx";
import { CALL_SOUND_FILES, MEETING_CONST } from "../constants";
import type { TimerState } from "./models";
import type { CallRoomStore } from "./store";


/**
 * MeetingTimerStore handles the meeting countdown timer.
 * Responsibilities:
 * - Track remaining time in the meeting
 * - Handle timer expiration notifications
 * - Provide formatted time display
 */
export class MeetingTimerStore {

    callRoomStore: CallRoomStore;

    remainingSeconds: number = 0;
    isTimeExpired: boolean = false;
    isMeetingTimeEndedModalOpen: boolean = false;

    private _timerInterval: ReturnType<typeof setInterval> | null = null;
    private _hasShownTimeExpiredToast: boolean = false;

    constructor({ callRoomStore }: { callRoomStore: CallRoomStore }) {
        this.callRoomStore = callRoomStore;

        makeObservable(this, {
            remainingSeconds: observable,
            isTimeExpired: observable,
            isMeetingTimeEndedModalOpen: observable,
        });
    }


    //#region Common Getters
    private get meetingDetails() {
        return this.callRoomStore.meetingDetails;
    }

    private get meetingZone() {
        return this.callRoomStore.meetingZone;
    }

    private get isCurrentParticipantHost() {
        return this.callRoomStore.isCurrentParticipantHost;
    }
    //#endregion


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

        const urgentThresholdSeconds = MEETING_CONST.TIMER_URGENT_THRESHOLD / 1000;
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


    //#region Timer Management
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
}
