import { logger } from "@/core/utils/logger";
import { MEETING_CONST, MEETING_ERROR_CODES } from "../constants";
import { dismissNoParticipantsToast, showNoParticipantsToast } from "../components/toast";
import { PostCallReason } from "../models";
import type { CallRoomStore } from "./store";

/**
 * MeetingHealthStore handles health monitoring for the call room.
 * - Alone detection
 * - Heartbeat error detection (session token invalid/expired)
 */
export class MeetingHealthStore {
    callRoomStore: CallRoomStore;

    // Private State
    private _healthCheckIntervalId: ReturnType<typeof setInterval> | null = null;
    private _aloneStartTime: number | null = null;
    private _aloneWarningShown: boolean = false;
    private _hasHandledHeartbeatError: boolean = false;

    constructor({ callRoomStore }: { callRoomStore: CallRoomStore }) {
        this.callRoomStore = callRoomStore;
    }

    //#region Getters
    private get participants() {
        return this.callRoomStore.participantStore.participants;
    }

    private get meetingZone() {
        return this.callRoomStore.meetingZone;
    }

    private get t() {
        return this.callRoomStore.t;
    }
    //#endregion

    //#region Health Check Polling
    startHealthCheckPolling() {
        this.stopHealthCheckPolling();
        this._hasHandledHeartbeatError = false;

        logger.debug("Starting health check polling");
        this._healthCheckIntervalId = setInterval(() => {
            this.runHealthChecks();
        }, MEETING_CONST.HEARTBEAT_INTERVAL);
    }

    stopHealthCheckPolling() {
        if (this._healthCheckIntervalId) {
            clearInterval(this._healthCheckIntervalId);
            this._healthCheckIntervalId = null;
        }
    }

    private runHealthChecks() {
        this.checkAloneStatus();
        this.checkHeartbeatHealth();
    }
    //#endregion

    //#region Alone Detection
    private checkAloneStatus() {
        const participantCount = this.participants.length;

        if (participantCount > 1) return;

        if (this._aloneStartTime === null) {
            this._aloneStartTime = Date.now();
            return;
        }

        const aloneTime = Date.now() - this._aloneStartTime;

        if (aloneTime >= MEETING_CONST.ALONE_AUTO_LEAVE_TIME) {
            logger.info(`User alone for ${aloneTime}ms, auto-leaving meeting`);
            this.leaveMeetingSinceNoParticipants();
            return;
        }

        if (aloneTime >= MEETING_CONST.ALONE_WARNING_TIME && !this._aloneWarningShown) {
            logger.info(`User alone for ${aloneTime}ms, showing warning`);
            this._aloneWarningShown = true;
            showNoParticipantsToast(
                this.t,
                () => this.dismissNoParticipantsWarning(),
                () => this.leaveMeetingSinceNoParticipants()
            );
        }
    }

    onParticipantCountChanged() {
        const participantCount = this.participants.length;
        if (participantCount > 1) {
            this._aloneStartTime = null;
            this._aloneWarningShown = false;
            dismissNoParticipantsToast();
        } else if (participantCount === 1 && this._aloneStartTime === null) {
            this._aloneStartTime = Date.now();
        }
    }

    async leaveMeetingSinceNoParticipants() {
        dismissNoParticipantsToast();
        // Exit PiP before leaving — ensures DOM is moved back before phase transition
        if (this.callRoomStore.miniPlayerStore.isInPipMode) {
            this.callRoomStore.miniPlayerStore.togglePip();
        }
        await this.callRoomStore.leave();
        this.meetingZone.enterPostCall(PostCallReason.NO_PARTICIPANTS);
    }

    dismissNoParticipantsWarning() {
        this._aloneWarningShown = false;
        dismissNoParticipantsToast();
    }
    //#endregion

    //#region Heartbeat Error Detection
    private async checkHeartbeatHealth() {
        if (this._hasHandledHeartbeatError) return;
        const error = this.meetingZone.heartbeatStore.appError;
        if (error?.code === MEETING_ERROR_CODES.MEETING_SESSION_TOKEN_NOT_FOUND) {
            this._hasHandledHeartbeatError = true;
            // Exit PiP before leaving — ensures DOM is moved back before phase transition
            if (this.callRoomStore.miniPlayerStore.isInPipMode) {
                this.callRoomStore.miniPlayerStore.togglePip();
            }
            await this.callRoomStore.leave({ shouldEndMeeting: false });
            this.meetingZone.enterPostCall(PostCallReason.JOINED_ANOTHER_SESSION);
        } else if (error?.code === MEETING_ERROR_CODES.MEETING_APPT_COMPLETED) {
            this._hasHandledHeartbeatError = true;
            if (this.callRoomStore.miniPlayerStore.isInPipMode) {
                this.callRoomStore.miniPlayerStore.togglePip();
            }
            await this.callRoomStore.leave({ shouldEndMeeting: false });
            this.meetingZone.enterPostCall(PostCallReason.MEETING_COMPLETED);
        }
    }
    //#endregion
}
