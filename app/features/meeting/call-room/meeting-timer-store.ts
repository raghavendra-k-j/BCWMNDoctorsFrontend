import { logger } from "@/core/utils/logger";
import { makeObservable, observable, runInAction } from "mobx";
import { formatApptTime } from "../ui-utils";
import type { CallRoomStore } from "./store";

/**
 * MeetingTimerStore handles the meeting time display.
 * Responsibilities:
 * - Track current time
 * - Provide formatted time display
 */
export class MeetingTimerStore {

    callRoomStore: CallRoomStore;

    currentTime: Date = new Date();
    
    private _timerInterval: ReturnType<typeof setInterval> | null = null;

    constructor({ callRoomStore }: { callRoomStore: CallRoomStore }) {
        this.callRoomStore = callRoomStore;

        makeObservable(this, {
            currentTime: observable.ref,
        });
    }

    //#region Computed Properties
    get formattedCurrentTime(): string {
        return formatApptTime(this.currentTime);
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

        // Start interval to update every second (to catch minute changes precisely)
        this._timerInterval = setInterval(() => {
            runInAction(() => {
                this.currentTime = new Date();
            });
        }, 1000);
        
        logger.debug("Meeting clock started");
    }

    stopMeetingTimer() {
        if (this._timerInterval) {
            clearInterval(this._timerInterval);
            this._timerInterval = null;
        }
        logger.debug("Meeting clock stopped");
    }
    //#endregion
}
