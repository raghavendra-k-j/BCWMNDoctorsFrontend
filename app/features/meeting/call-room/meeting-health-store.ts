import { logger } from "@/core/utils/logger";
import { makeObservable, observable, runInAction } from "mobx";
import { MEETING_CONST } from "../constants";
import { PostCallReason } from "../models";
import type { CallRoomStore } from "./store";


/**
 * MeetingHealthStore handles health monitoring for the call room.
 * Responsibilities:
 * - Alone detection (warning when user is alone for too long)
 * - Health check polling
 * - Auto-leave when alone for extended period
 * 
 * Note: Session heartbeat is now handled by HeartbeatStore (in zone-store).
 */
export class MeetingHealthStore {

    callRoomStore: CallRoomStore;

    /** Whether the no participants warning modal is open */
    isNoParticipantsWarningModalOpen: boolean = false;

    private _healthCheckInterval: ReturnType<typeof setInterval> | null = null;

    /** Timestamp when user became alone, null if not alone */
    private _aloneStartTime: number | null = null;
    /** Whether the warning modal has been shown for current alone period */
    private _aloneWarningShown: boolean = false;

    constructor({ callRoomStore }: { callRoomStore: CallRoomStore }) {
        this.callRoomStore = callRoomStore;

        makeObservable(this, {
            isNoParticipantsWarningModalOpen: observable,
        });
    }


    //#region Common Getters
    private get participants() {
        return this.callRoomStore.participants;
    }

    private get meetingZone() {
        return this.callRoomStore.meetingZone;
    }

    private get heartbeatStore() {
        return this.meetingZone.heartbeatStore;
    }
    //#endregion


    //#region Health Check Polling
    /**
     * Starts the health check polling interval.
     * Runs checks every HEALTH_CHECK_INTERVAL_MS to detect issues like being alone.
     */
    startHealthCheckPolling() {
        this.stopHealthCheckPolling();
        
        logger.debug("Starting health check polling");
        this._healthCheckInterval = setInterval(() => {
            this.runHealthChecks();
        }, MEETING_CONST.CALL_ROOM_SYNC_INTERVAL);
    }

    /**
     * Stops the health check polling interval.
     */
    stopHealthCheckPolling() {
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
            this.checkAloneStatus();
            this.checkHeartbeatHealth();
        } catch (error) {
            logger.error("Error running health checks", error);
        }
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
        await this.callRoomStore.leave();
        
        // Navigate to post-call with the specific reason
        this.meetingZone.enterPostCall(PostCallReason.NO_PARTICIPANTS);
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

    /**
     * Checks the heartbeat health.
     * If the heartbeat has persistent errors, it may indicate session issues.
     * The actual heartbeat sending is handled by HeartbeatStore.
     */
    private checkHeartbeatHealth() {
        // HeartbeatStore handles the actual heartbeat sending.
        // Here we just monitor if there are persistent errors.
        if (this.heartbeatStore.hasError) {
            logger.warn("Heartbeat has errors - connection may be unstable");
            // Note: We don't auto-leave on heartbeat errors as they could be transient.
            // The server will handle session cleanup if needed.
        }
    }
    //#endregion
}
