import { logger } from "@/core/utils/logger";
import { makeObservable, observable, runInAction } from "mobx";
import type { MeetingStore } from "./store";

export class MeetingTimerStore {
    parentStore: MeetingStore;

    remainingTime: number = 0; // in seconds
    isMeetingEnded: boolean = false;
    isTimeoutDismissed: boolean = false;
    private timerInterval: NodeJS.Timeout | null = null;

    constructor({ parentStore }: { parentStore: MeetingStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            remainingTime: observable,
            isMeetingEnded: observable,
            isTimeoutDismissed: observable,
        });
    }

    dismissTimeout() {
        this.isTimeoutDismissed = true;
        logger.debug("Meeting timeout dismissed by host");
    }

    startTimer() {
        if (this.timerInterval) return;

        logger.debug("Starting meeting timer");
        this.updateTimer(); // Initial update

        this.timerInterval = setInterval(() => {
            this.updateTimer();
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
            logger.debug("Stopped meeting timer");
        }
    }

    private updateTimer() {
        const meetingDetails = this.parentStore.meetingDetails;
        if (!meetingDetails) return;

        const now = new Date();
        const endsAt = meetingDetails.endsAt;
        const diffInSeconds = Math.floor((endsAt.getTime() - now.getTime()) / 1000);

        runInAction(() => {
            if (diffInSeconds <= 0) {
                this.remainingTime = 0;
                if (!this.isMeetingEnded) {
                    this.isMeetingEnded = true;
                    logger.debug("Meeting time ended");
                }
            } else {
                this.remainingTime = diffInSeconds;
                this.isMeetingEnded = false;
            }
        });
    }

    get formattedTime(): string {
        const hours = Math.floor(this.remainingTime / 3600);
        const minutes = Math.floor((this.remainingTime % 3600) / 60);
        const seconds = this.remainingTime % 60;

        const pad = (num: number) => num.toString().padStart(2, '0');

        if (hours > 0) {
            return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
        }
        return `${pad(minutes)}:${pad(seconds)}`;
    }
}
