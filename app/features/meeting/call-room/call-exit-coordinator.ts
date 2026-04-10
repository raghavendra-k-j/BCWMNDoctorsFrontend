import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { leaveMeeting } from "@/domain/appt/services/meeting-service";
import { DataState } from "@/ui/utils/data-state";
import { runInAction } from "mobx";
import { CALL_SOUND_FILES } from "../constants";
import { CallPhase } from "../models";
import type { CallRoomStore } from "./store";
import {
    CallExitTransportMode,
    type CallExitContext,
    type CallExitRequest,
} from "./models";

/**
 * CallExitCoordinator is the single execution pipeline for all call exit flows.
 *
 * It owns:
 * - PiP teardown before UI transitions
 * - backend leave notification
 * - SDK leave requests
 * - leave-state transitions
 * - post-call transition with a typed exit context
 * - deduplication when multiple exit sources race
 */
export class CallExitCoordinator {
    /**
     * Active exit promise reused across duplicate exit requests while an exit is already running.
     */
    private activeExitPromise: Promise<void> | null = null;

    constructor(private readonly callRoomStore: CallRoomStore) { }

    /**
     * Requests a call exit using a fully typed contract.
     * If an exit is already in progress, the active promise is reused.
     */
    requestExit(request: CallExitRequest) {
        if (this.callRoomStore.meetingZone.callPhase === CallPhase.POST_CALL) {
            logger.debug("Ignoring call exit request because meeting is already in POST_CALL", request.source);
            return Promise.resolve();
        }

        if (this.activeExitPromise) {
            logger.debug("Reusing active call exit request", request.source);
            return this.activeExitPromise;
        }

        this.activeExitPromise = this.performExit(request).finally(() => {
            this.activeExitPromise = null;
        });

        return this.activeExitPromise;
    }

    /**
     * Executes the complete exit flow for the provided request.
     */
    private async performExit(request: CallExitRequest) {
        try {
            logger.debug("Executing call exit request", request);
            this.exitPipIfNeeded();

            if (request.transportMode === CallExitTransportMode.LEAVE_MEETING) {
                await this.leaveMeeting(request);
            } else {
                this.resetLeaveStateIfNeeded();
            }

            this.transitionToPostCall(request);
        }
        catch (error) {
            logger.error("Failed to execute call exit request", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.callRoomStore.leaveState = DataState.error(appError);
            });
            throw error;
        }
    }

    /**
     * Moves meeting content back from PiP before any post-call transition unmounts the room.
     */
    private exitPipIfNeeded() {
        if (this.callRoomStore.miniPlayerStore.isInPipMode) {
            this.callRoomStore.miniPlayerStore.togglePip();
        }
    }

    /**
     * Performs the actual SDK leave request and updates local leave state.
     */
    private async leaveMeeting(request: CallExitRequest) {
        runInAction(() => {
            this.callRoomStore.leaveState = DataState.loading();
        });

        if (request.playEndSound) {
            this.callRoomStore.meetingZone.playSound(CALL_SOUND_FILES.CALL_END);
        }

        if (request.notifyBackend && this.callRoomStore.meetingToken.sessionToken) {
            leaveMeeting(this.callRoomStore.meetingToken.sessionToken).catch(err => {
                logger.error("Failed to notify backend about leaving meeting", err);
            });
        }

        await this.callRoomStore.meetingClient.leave({ end: request.shouldEndMeeting });

        runInAction(() => {
            this.callRoomStore.leaveState = DataState.data(undefined);
        });
    }

    /**
     * Clears a stale loading state when the transport already ended the call externally.
     */
    private resetLeaveStateIfNeeded() {
        if (this.callRoomStore.leaveState.isLoading) {
            runInAction(() => {
                this.callRoomStore.leaveState = DataState.data(undefined);
            });
        }
    }

    /**
     * Enters post-call with the exit context derived from the request.
     */
    private transitionToPostCall(request: CallExitRequest) {
        const exitContext: CallExitContext = {
            initiator: request.initiator,
            source: request.source,
            postCallReason: request.postCallReason,
            postCallErrorCode: request.postCallErrorCode,
            inAppClosePolicy: request.inAppClosePolicy,
        };

        this.callRoomStore.meetingZone.enterPostCall(exitContext);
    }
}
