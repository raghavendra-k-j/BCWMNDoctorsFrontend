import type { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { PresenceLocation, type MeetingStatusRes } from "@/domain/appt/models/meeting-details";
import { sendHeartbeat } from "@/domain/appt/services/meeting-service";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { MEETING_CONST } from "./constants";
import type { MeetingStore } from "./store";

//#region Context and Hooks
export const HeartbeatStoreContext = createContext<HeartbeatStore | null>(null);
export const useHeartbeatStore = () => {
    const store = useContext(HeartbeatStoreContext);
    if (!store) {
        throw new Error("useHeartbeatStore must be used within a HeartbeatStoreContext.Provider");
    }
    return store;
};
//#endregion

//#region Heartbeat Store
export class HeartbeatStore {

    private meetingStore: MeetingStore;

    // Observable State
    meetingStatusRes: MeetingStatusRes | null = null;
    appError: AppError | null = null;

    // Internal State
    private intervalId: ReturnType<typeof setInterval> | null = null;
    private isRunning: boolean = false;
    private currentLocation: PresenceLocation = PresenceLocation.OFFLINE;
    private sessionToken: string | null = null;

    constructor({ meetingStore }: { meetingStore: MeetingStore }) {
        this.meetingStore = meetingStore;
        makeObservable(this, {
            meetingStatusRes: observable.ref,
            appError: observable.ref,
            isLiveNow: computed,
        });
    }

    //#region Common Getters
    // Provides live update about weather the meeting has started or not
    get isLiveNow(): boolean {
        return this.meetingStatusRes?.isLiveNow ?? false;
    }

    // Provides live update about weather the participant presence location
    getParticipantPresence(participantId: string): PresenceLocation {
        const participant = this.meetingStatusRes?.participants.find(p => p.participantId === participantId);
        return participant?.effectivePresenceLocation ?? PresenceLocation.OFFLINE;
    }
    //#endregion

    //#region Methods
    /**
     * Idempotent method: safely starts or updates the heartbeat.
     * If called while running, it updates internal state and resets the timer
     * to prevent "double pings" (immediate update + pending timer).
     */
    startHeartbeat({ location, sessionToken }: { location: PresenceLocation, sessionToken: string | null }): void {
        logger.debug("Starting heartbeat", { location, sessionToken });
        const hasStateChanged = this.currentLocation !== location || this.sessionToken !== sessionToken;
        const wasRunning = this.isRunning;

        // Update internal state immediately
        this.currentLocation = location;
        this.sessionToken = sessionToken;
        this.isRunning = true;

        if (!wasRunning) {
            // Clear previous errors so UI doesn't show stale error states
            runInAction(() => { this.appError = null; });
            this.setupInterval();
            this.sendHeartbeatRequest();
            return;
        }

        // If data changed while running, restart the timer to sync the rhythm
        if (hasStateChanged) {
            this.setupInterval();
            this.sendHeartbeatRequest();
        }
    }

    stopHeartbeat(): void {
        logger.debug("Stopping heartbeat");
        if (!this.isRunning) return;
        this.clearIntervalTimer();
        this.isRunning = false;
        this.currentLocation = PresenceLocation.OFFLINE;
    }

    unmount(): void {
        this.stopHeartbeat();
        runInAction(() => {
            this.meetingStatusRes = null;
            this.appError = null;
        });
    }

    private setupInterval() {
        this.clearIntervalTimer();
        this.intervalId = setInterval(
            () => this.sendHeartbeatRequest(),
            MEETING_CONST.HEARTBEAT_INTERVAL
        );
    }

    private clearIntervalTimer() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    private async sendHeartbeatRequest(): Promise<void> {
        const { meetingLink, participantId, password } = this.meetingStore;

        const result = await sendHeartbeat(meetingLink, {
            participantId: participantId,
            password: password,
            sessionToken: this.sessionToken,
            location: this.currentLocation,
        });

        if (result.isError()) {
            runInAction(() => {
                this.appError = result.error;
            });
            return;
        }

        runInAction(() => {
            this.meetingStatusRes = result.getData();
            this.appError = null;
        });
    }
}
//#endregion