import { AttendeeRole, PresenceLocation, type HeartbeatParticipant, type HeartbeatResponse } from "@/domain/appt/models/meeting-details";
import { sendHeartbeat } from "@/domain/appt/services/meeting-service";
import { logger } from "@/core/utils/logger";
import { makeObservable, observable, computed, runInAction } from "mobx";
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

/**
 * HeartbeatStore manages periodic heartbeat requests to maintain presence
 * and receive real-time meeting status updates.
 * 
 * Used in both pre-call (IN_LOBBY) and in-call (IN_CALL) phases.
 */
export class HeartbeatStore {
    
    //#region Properties
    private meetingStore: MeetingStore;
    private intervalId: ReturnType<typeof setInterval> | null = null;
    
    /** Current heartbeat response from server */
    meetingStatus: HeartbeatResponse | null = null;
    
    /** Whether heartbeat is currently running */
    isRunning: boolean = false;
    
    /** Current location being sent in heartbeat */
    currentLocation: PresenceLocation = PresenceLocation.OFFLINE;
    
    /** Whether the last heartbeat request failed */
    hasError: boolean = false;
    //#endregion
    
    //#region Constructor
    constructor({ meetingStore }: { meetingStore: MeetingStore }) {
        this.meetingStore = meetingStore;
        makeObservable(this, {
            meetingStatus: observable.ref,
            isRunning: observable,
            currentLocation: observable,
            hasError: observable,
            
            // Computed
            isStarted: computed,
            isLiveNow: computed,
            isDoctorLive: computed,
            isPatientLive: computed,
            liveParticipants: computed,
            canJoinMeeting: computed,
            participants: computed,
        });
    }
    //#endregion
    
    //#region Computed Properties
    /** Whether the meeting has been started by the host */
    get isStarted(): boolean {
        return this.meetingStatus?.isStarted ?? false;
    }
    
    /** Whether the meeting is currently live (at least one participant is in-call) */
    get isLiveNow(): boolean {
        return this.meetingStatus?.isLiveNow ?? false;
    }
    
    /** Whether the doctor is currently live (IN_CALL or IN_LOBBY) */
    get isDoctorLive(): boolean {
        return this.participants.some(
            p => p.role === AttendeeRole.DOCTOR && p.presenceLocation !== PresenceLocation.OFFLINE
        );
    }
    
    /** Whether the doctor is in the call room */
    get isDoctorInCall(): boolean {
        return this.participants.some(
            p => p.role === AttendeeRole.DOCTOR && p.presenceLocation === PresenceLocation.IN_CALL
        );
    }
    
    /** Whether the patient is currently live */
    get isPatientLive(): boolean {
        return this.participants.some(
            p => p.role === AttendeeRole.PATIENT && p.presenceLocation !== PresenceLocation.OFFLINE
        );
    }
    
    /** All participants who are not offline */
    get liveParticipants(): HeartbeatParticipant[] {
        return this.participants.filter(p => p.presenceLocation !== PresenceLocation.OFFLINE);
    }
    
    /** All participants from latest heartbeat */
    get participants(): HeartbeatParticipant[] {
        return this.meetingStatus?.participants ?? [];
    }
    
    /** Whether the user can join the meeting (meeting started AND doctor is in call) */
    get canJoinMeeting(): boolean {
        return this.isStarted && this.isDoctorInCall;
    }
    
    /** Get presence location for a specific participant by ID */
    getParticipantPresence(participantId: string): PresenceLocation {
        const participant = this.participants.find(p => p.participantId === participantId);
        return participant?.presenceLocation ?? PresenceLocation.OFFLINE;
    }
    //#endregion
    
    //#region Lifecycle Methods
    /**
     * Start the heartbeat with the specified location.
     * Sends an immediate heartbeat, then continues at the configured interval.
     */
    start(location: PresenceLocation): void {
        if (this.isRunning) {
            logger.warn("HeartbeatStore: Already running, updating location only");
            this.updateLocation(location);
            return;
        }
        
        logger.debug("HeartbeatStore: Starting heartbeat with location:", location);
        
        runInAction(() => {
            this.isRunning = true;
            this.currentLocation = location;
            this.hasError = false;
        });
        
        // Send immediate heartbeat
        this.sendHeartbeatRequest();
        
        // Start interval
        this.intervalId = setInterval(() => {
            this.sendHeartbeatRequest();
        }, MEETING_CONST.HEARTBEAT_INTERVAL);
    }
    
    /**
     * Stop the heartbeat and clear interval.
     */
    stop(): void {
        if (!this.isRunning) {
            return;
        }
        
        logger.debug("HeartbeatStore: Stopping heartbeat");
        
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        
        runInAction(() => {
            this.isRunning = false;
            this.currentLocation = PresenceLocation.OFFLINE;
        });
    }
    
    /**
     * Update the location being sent in heartbeat (e.g., when entering call room).
     */
    updateLocation(location: PresenceLocation): void {
        if (this.currentLocation === location) {
            return;
        }
        
        logger.debug("HeartbeatStore: Updating location from", this.currentLocation, "to", location);
        
        runInAction(() => {
            this.currentLocation = location;
        });
        
        // Send immediate heartbeat with new location
        if (this.isRunning) {
            this.sendHeartbeatRequest();
        }
    }
    
    /**
     * Reset the store state (used on unmount).
     */
    reset(): void {
        this.stop();
        runInAction(() => {
            this.meetingStatus = null;
            this.hasError = false;
        });
    }
    //#endregion
    
    //#region Private Methods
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
            // Don't stop heartbeat on error, just log and continue
            // Meeting might have ended - check error code if needed
            return;
        }
        
        runInAction(() => {
            this.meetingStatus = result.data ?? null;
            this.hasError = false;
        });
    }
    //#endregion
}
