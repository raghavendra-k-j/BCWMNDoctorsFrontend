import { PostCallReason } from "../models";
import {
    type CallExitRequest,
    CallExitInitiator,
    CallExitSource,
    CallExitTransportMode,
    InAppClosePolicy,
} from "./models";

/**
 * Builds a typed request for a user-initiated exit.
 * All manual leave/end actions should start from this factory so the coordinator receives
 * the same metadata regardless of which UI surface triggered the action.
 */
export function createUserExitRequest({
    source,
    shouldEndMeeting,
    closePolicy,
}: {
    /** The UI surface that triggered the exit. */
    source: CallExitSource;
    /** Whether the meeting should be ended for every participant. */
    shouldEndMeeting: boolean;
    /** How the in-app floating shell should behave after the exit completes. */
    closePolicy: InAppClosePolicy;
}): CallExitRequest {
    return {
        initiator: CallExitInitiator.USER,
        source,
        shouldEndMeeting,
        transportMode: CallExitTransportMode.LEAVE_MEETING,
        playEndSound: true,
        notifyBackend: true,
        postCallReason: PostCallReason.ENDED_BY_USER,
        inAppClosePolicy: closePolicy,
    };
}

/**
 * Builds the request used when the meeting is auto-closed because no one else joined.
 */
export function createNoParticipantsExitRequest(shouldEndMeeting: boolean): CallExitRequest {
    return {
        initiator: CallExitInitiator.SYSTEM,
        source: CallExitSource.NO_PARTICIPANTS,
        shouldEndMeeting,
        transportMode: CallExitTransportMode.LEAVE_MEETING,
        playEndSound: true,
        notifyBackend: true,
        postCallReason: PostCallReason.NO_PARTICIPANTS,
        inAppClosePolicy: InAppClosePolicy.NEVER,
    };
}

/**
 * Builds the request used when another session invalidates the current session token.
 */
export function createHeartbeatJoinedAnotherSessionExitRequest(): CallExitRequest {
    return {
        initiator: CallExitInitiator.SYSTEM,
        source: CallExitSource.HEARTBEAT_JOINED_ANOTHER_SESSION,
        shouldEndMeeting: false,
        transportMode: CallExitTransportMode.LEAVE_MEETING,
        playEndSound: true,
        notifyBackend: true,
        postCallReason: PostCallReason.JOINED_ANOTHER_SESSION,
        inAppClosePolicy: InAppClosePolicy.NEVER,
    };
}

/**
 * Builds the request used when the backend marks the meeting as completed.
 */
export function createHeartbeatMeetingCompletedExitRequest(shouldEndMeeting: boolean): CallExitRequest {
    return {
        initiator: CallExitInitiator.SYSTEM,
        source: CallExitSource.HEARTBEAT_MEETING_COMPLETED,
        shouldEndMeeting,
        transportMode: CallExitTransportMode.LEAVE_MEETING,
        playEndSound: true,
        notifyBackend: true,
        postCallReason: PostCallReason.MEETING_COMPLETED,
        inAppClosePolicy: InAppClosePolicy.ALWAYS,
    };
}

/**
 * Builds the request used when the transport closes before the app asks the SDK to leave.
 */
export function createTransportClosedExitRequest(reason: PostCallReason): CallExitRequest {
    return {
        initiator: CallExitInitiator.TRANSPORT,
        source: CallExitSource.CONNECTION_CLOSED,
        shouldEndMeeting: false,
        transportMode: CallExitTransportMode.TRANSITION_ONLY,
        playEndSound: false,
        notifyBackend: false,
        postCallReason: reason,
        inAppClosePolicy: InAppClosePolicy.NEVER,
    };
}

/**
 * Builds the request used when the transport fails unexpectedly.
 */
export function createTransportFailedExitRequest(errorCode?: number): CallExitRequest {
    return {
        initiator: CallExitInitiator.TRANSPORT,
        source: CallExitSource.CONNECTION_FAILED,
        shouldEndMeeting: false,
        transportMode: CallExitTransportMode.TRANSITION_ONLY,
        playEndSound: false,
        notifyBackend: false,
        postCallReason: PostCallReason.CONNECTION_FAILED,
        postCallErrorCode: errorCode,
        inAppClosePolicy: InAppClosePolicy.NEVER,
    };
}
