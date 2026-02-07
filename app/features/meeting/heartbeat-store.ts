import { PresenceLocation, type HeartbeatParticipant, type HeartbeatResponse } from "@/domain/appt/models/meeting-details";
import { sendHeartbeat } from "@/domain/appt/services/meeting-service";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { MEETING_CONST } from "./constants";
import type { MeetingStore } from "./store";

export const HeartbeatStoreContext = createContext<HeartbeatStore | null>(null);
export const useHeartbeatStore = () => {
    const store = useContext(HeartbeatStoreContext);
    if (!store) {
        throw new Error("useHeartbeatStore must be used within a HeartbeatStoreContext.Provider");
    }
    return store;
};

export class HeartbeatStore {

    private meetingStore: MeetingStore;
    private intervalId: ReturnType<typeof setInterval> | null = null;
    heartbeatResponse: HeartbeatResponse | null = null;
    isRunning: boolean = false;
    currentLocation: PresenceLocation = PresenceLocation.OFFLINE;
    hasError: boolean = false;

    constructor({ meetingStore }: { meetingStore: MeetingStore }) {
        this.meetingStore = meetingStore;
        makeObservable(this, {
            heartbeatResponse: observable.ref,
            isRunning: observable,
            currentLocation: observable,
            hasError: observable,
            isLiveNow: computed,
        });
    }

    //#region Computed
    private get participants(): HeartbeatParticipant[] {
        return this.heartbeatResponse?.participants ?? [];
    }

    get isLiveNow(): boolean {
        return this.heartbeatResponse?.isLiveNow ?? false;
    }
    //#endregion

    //#region Methods
    getParticipantPresence(participantId: string): PresenceLocation {
        const participant = this.participants.find(p => p.participantId === participantId);
        return participant?.presenceLocation ?? PresenceLocation.OFFLINE;
    }

    start(location: PresenceLocation): void {
        if (this.isRunning) {
            this.updateLocation(location);
            return;
        }
        runInAction(() => {
            this.isRunning = true;
            this.currentLocation = location;
            this.hasError = false;
        });
        this.sendHeartbeatRequest();
        this.intervalId = setInterval(() => this.sendHeartbeatRequest(), MEETING_CONST.HEARTBEAT_INTERVAL);
    }

    stop(): void {
        if (!this.isRunning) return;
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        runInAction(() => {
            this.isRunning = false;
            this.currentLocation = PresenceLocation.OFFLINE;
        });
    }

    updateLocation(location: PresenceLocation): void {
        if (this.currentLocation === location) return;
        runInAction(() => {
            this.currentLocation = location;
        });
        if (this.isRunning) {
            this.sendHeartbeatRequest();
        }
    }

    reset(): void {
        this.stop();
        runInAction(() => {
            this.heartbeatResponse = null;
            this.hasError = false;
        });
    }

    private async sendHeartbeatRequest(): Promise<void> {
        const { meetingLink, participantId, password } = this.meetingStore;
        const result = await sendHeartbeat(meetingLink, {
            participantId,
            password,
            location: this.currentLocation,
        });
        if (result.isError()) {
            runInAction(() => {
                this.hasError = true;
            });
            return;
        }
        runInAction(() => {
            this.heartbeatResponse = result.data ?? null;
            this.hasError = false;
        });
    }
    //#endregion
}