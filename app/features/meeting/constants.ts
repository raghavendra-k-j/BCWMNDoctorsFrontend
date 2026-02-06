export const MEETING_KEYS = {
};


export const MEETING_CONST = {
    /** Interval for running call room sync checks (in milliseconds) */
    CALL_ROOM_SYNC_INTERVAL: 5000, // 5 seconds
    
    /** Time alone before showing warning modal (in milliseconds) */
    ALONE_WARNING_TIME: 5 * 60 * 1000, // 5 minutes
    
    /** Time alone before auto-leaving the meeting (in milliseconds) */
    ALONE_AUTO_LEAVE_TIME: 10 * 60 * 1000, // 10 minutes
};


export const MEETING_ERROR_CODES = {
    /** Error Code: Session not found during heartbeat */
    MEETING_UPDATE_LAST_ACTIVE_SESSION_NOT_FOUND: "MEETING_UPDATE_LAST_ACTIVE_SESSION_NOT_FOUND",
};



export const CAMERA_STATE_PREFERENCE_KEY = "meeting_camera_state_preference";
export const MICROPHONE_STATE_PREFERENCE_KEY = "meeting_microphone_state_preference";
export const DEVICE_SETUP_COMPLETED_KEY = "meeting_device_setup_completed";
export const EARLY_SETUP_DISMISSED_KEY = "meeting_early_setup_dismissed";
export const SPEED_TEST_CACHE_KEY = "meeting_speed_test_cache";

/** Speed test interval in milliseconds (24 hours) - test won't auto-run within this period */
export const SPEED_TEST_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24 hours

export const GUEST_NAME_MIN_LENGTH = 2;
export const GUEST_NAME_MAX_LENGTH = 50;


export const CALL_SOUND_FILES = {
    CALL_END: '/sounds/call-end.mp3',
    CALL_ENTER: '/sounds/call-enter.mp3',
    SOUND_TEST: '/sounds/sound-test.mp3',
    MESSAGE_RECEIVED: '/sounds/message-received.mp3',
};


export const MINI_PLAYER_WIDTH_THRESHOLD = 300;
export const MINI_PLAYER_HEIGHT_THRESHOLD = 500;

export const TIMER_URGENT_THRESHOLD = 5 * 60 * 1000; // 5 minutes

export const CHAT_MESSAGE_MAX_LENGTH = 500;

// In-App Floating Window Constants
/** Default width when minimized (used for initial minimize position) */
export const IN_APP_MINIMIZED_WIDTH = 360;
/** Default height when minimized (used for initial minimize position) */
export const IN_APP_MINIMIZED_HEIGHT = 740;
/** Default minimized size object */
export const IN_APP_MINIMIZED_SIZE = {
    width: IN_APP_MINIMIZED_WIDTH,
    height: IN_APP_MINIMIZED_HEIGHT,
};
/** Minimum width the window can be resized to */
export const IN_APP_MIN_WINDOW_WIDTH = 200;
/** Minimum height the window can be resized to */
export const IN_APP_MIN_WINDOW_HEIGHT = 200;
/** Padding from screen edges when positioning minimized window */
export const IN_APP_WINDOW_EDGE_PADDING = 20;

//Parameters needed for meeting page to load
export const MEETING_PAGE_QUERY_PARAMS = {
    AUTO_JOIN: "auto_join",
    PARTICIPANT_ID: "participantId",
    PASSWORD: "password",
};
