import type { PostCallReason } from "../models";


export enum OpenedCallPanel {
    PARTICIPANTS, SETTINGS, CHAT, INFO, NONE
}

export enum SpotlightMode {
    NONE,
    SCREEN_SHARE,
    PINNED_USER,
}

export type SpotlightContent = {
    mode: SpotlightMode;
    userId: number | null;
};

export enum ScreenShareState {
    IDLE = 'idle',
    SHARING = 'sharing',
    VIEWING = 'viewing',
}

/*

*/
export type TimerState = 'expired' | 'warning' | 'normal';


/**
 * Identifies who initiated the call exit request.
 */
export enum CallExitInitiator {
    /** A user explicitly asked to leave or end the call. */
    USER = "user",
    /** Application logic triggered the exit automatically. */
    SYSTEM = "system",
    /** The underlying meeting connection layer (SDK / WebRTC transport) closed or failed outside a direct user action. */
    TRANSPORT = "transport",
}

/**
 * Names the exact UI or system path that requested the exit.
 * This makes logging, debugging, and policy decisions explicit.
 */
export enum CallExitSource {
    /** Exit requested from the main call-room footer button. */
    CALL_ROOM_FOOTER = "call_room_footer",
    /** Exit requested from the call-room mini player controls. */
    CALL_ROOM_MINI_CONTROLS = "call_room_mini_controls",
    /** Exit requested from the in-app floating window header controls. */
    IN_APP_WINDOW_CONTROL = "in_app_window_control",
    /** Exit requested by the in-app meeting store itself. */
    IN_APP_STORE_EXIT = "in_app_store_exit",
    /** Exit requested to switch from the current appointment meeting to another one. */
    APPOINTMENT_DETAILS_SWITCH = "appointment_details_switch",
    /** Exit requested from the call-room overtime warning toast. */
    CALL_ROOM_OVERTIME_TOAST = "call_room_overtime_toast",
    /** Exit triggered after the meeting stayed empty too long. */
    NO_PARTICIPANTS = "no_participants",
    /** Exit triggered when the session token becomes invalid because another session took over. */
    HEARTBEAT_JOINED_ANOTHER_SESSION = "heartbeat_joined_another_session",
    /** Exit triggered when the backend marks the meeting as completed. */
    HEARTBEAT_MEETING_COMPLETED = "heartbeat_meeting_completed",
    /** Exit triggered after the underlying transport closes normally. */
    CONNECTION_CLOSED = "connection_closed",
    /** Exit triggered after the underlying transport fails. */
    CONNECTION_FAILED = "connection_failed",
}

/**
 * Controls whether the coordinator should ask the SDK to leave or only transition local UI state.
 */
export enum CallExitTransportMode {
    /** Perform the normal SDK leave flow before transitioning to post-call. */
    LEAVE_MEETING = "leave_meeting",
    /** Skip SDK leave because the transport has already closed or failed. */
    TRANSITION_ONLY = "transition_only",
}

/**
 * Defines how the in-app floating shell should react after the call exits.
 */
export enum InAppClosePolicy {
    /** Never auto-close the in-app shell. */
    NEVER = "never",
    /** Auto-close only if the in-app shell is minimized when post-call is entered. */
    IF_MINIMIZED = "if_minimized",
    /** Always auto-close the in-app shell after the exit completes. */
    ALWAYS = "always",
}

/**
 * Persisted metadata about how a call exited.
 * MeetingZoneStore stores this so other layers can react without re-deriving intent.
 */
export type CallExitContext = {
    /** Who initiated the exit. */
    initiator: CallExitInitiator;
    /** Which UI or system path requested the exit. */
    source: CallExitSource;
    /** Reason shown in post-call UI. */
    postCallReason: PostCallReason;
    /** Optional transport error code for failure cases. */
    postCallErrorCode?: number;
    /** How the in-app floating shell should behave after the exit finishes. */
    inAppClosePolicy: InAppClosePolicy;
};

/**
 * Full execution contract for a call exit request.
 * The coordinator consumes this type so callers do not need to know the teardown steps.
 */
export type CallExitRequest = CallExitContext & {
    /** Whether the SDK should end the meeting for every participant. */
    shouldEndMeeting: boolean;
    /** Whether the coordinator should perform SDK leave or only transition state. */
    transportMode: CallExitTransportMode;
    /** Whether the local end-call sound should be played. */
    playEndSound: boolean;
    /** Whether the backend should be notified that this client left the meeting. */
    notifyBackend: boolean;
};
