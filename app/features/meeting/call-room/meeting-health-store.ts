import { logger } from "@/core/utils/logger";
import { makeObservable, observable, runInAction } from "mobx";
import { MEETING_CONST, MEETING_ERROR_CODES } from "../constants";
import { PostCallReason } from "../models";
import type { CallRoomStore } from "./store";

/**
 * MeetingHealthStore handles health monitoring for the call room.
 * - Alone detection
 * - Heartbeat error detection (session token invalid/expired)
 */
export class MeetingHealthStore {
    callRoomStore: CallRoomStore;

    // Observable State
    isNoParticipantsWarningModalOpen: boolean = false;

    // Private State
    private _healthCheckIntervalId: ReturnType<typeof setInterval> | null = null;
    private _aloneStartTime: number | null = null;
    private _aloneWarningShown: boolean = false;
    private _hasHandledHeartbeatError: boolean = false;

    constructor({ callRoomStore }: { callRoomStore: CallRoomStore }) {
        this.callRoomStore = callRoomStore;
        makeObservable(this, {
            isNoParticipantsWarningModalOpen: observable,
        });
    }

    //#region Getters
    private get participants() {
        return this.callRoomStore.participantStore.participants;
    }

    private get meetingZone() {
        return this.callRoomStore.meetingZone;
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
            runInAction(() => {
                this.isNoParticipantsWarningModalOpen = true;
                this._aloneWarningShown = true;
            });
        }
    }

    onParticipantCountChanged() {
        const participantCount = this.participants.length;
        if (participantCount > 1) {
            this._aloneStartTime = null;
            this._aloneWarningShown = false;
            runInAction(() => {
                this.isNoParticipantsWarningModalOpen = false;
            });
        } else if (participantCount === 1 && this._aloneStartTime === null) {
            this._aloneStartTime = Date.now();
        }
    }

    async leaveMeetingSinceNoParticipants() {
        runInAction(() => {
            this.isNoParticipantsWarningModalOpen = false;
        });
        await this.callRoomStore.leave();
        this.meetingZone.enterPostCall(PostCallReason.NO_PARTICIPANTS);
    }

    dismissNoParticipantsWarning() {
        runInAction(() => {
            this.isNoParticipantsWarningModalOpen = false;
        });
    }
    //#endregion

    //#region Heartbeat Error Detection
    private async checkHeartbeatHealth() {
        if (this._hasHandledHeartbeatError) return;
        const error = this.meetingZone.heartbeatStore.appError;
        if (error?.code === MEETING_ERROR_CODES.MEETING_SESSION_TOKEN_NOT_FOUND) {
            this._hasHandledHeartbeatError = true;
            await this.callRoomStore.leave({ shouldEndMeeting: false });
            this.meetingZone.enterPostCall(PostCallReason.JOINED_ANOTHER_SESSION);
        }
    }
    //#endregion
}
