export const MEETING_CONST = {

    // Interval for heartbeat with server
    HEARTBEAT_INTERVAL: 5000, // 5 seconds

    // Time alone before showing warning modal and auto-leaving the meeting
    ALONE_WARNING_TIME: 2 * 60 * 1000, // 2 minutes
    ALONE_AUTO_LEAVE_TIME: 3 * 60 * 1000, // 3 minutes

    // Speed test interval in milliseconds (1 hour) - test won't auto-run within this period
    SPEED_TEST_INTERVAL_MS: 1 * 60 * 60 * 1000, // 1 hour

    //Mini player width and height threshold
    TIMER_URGENT_THRESHOLD: 5 * 60 * 1000, // 5 minutes

    CHAT_MESSAGE_MAX_LENGTH: 500,

    //Mini Player(Picture in Picture) constants
    MINI_PLAYER: {
        WIDTH: 300,
        HEIGHT: 500,
    },

    // In-app floating window constants
    IN_APP_WINDOW_SIZE: {
        MIN_WIDTH: 200,
        MIN_HEIGHT: 200,
        DEFAULT_WIDTH: 360,
        DEFAULT_HEIGHT: 740,
        EDGE_PADDING: 20,
    },
};

export const MEETING_ERROR_CODES = {
    MEETING_HEARTBEAT_LAST_ACTIVE_SESSION_NOT_FOUND: "MEETING_HEARTBEAT_LAST_ACTIVE_SESSION_NOT_FOUND",
};

export const PREF_KEYS = {
    CAMERA_STATE: "meeting_camera_state_preference",
    MICROPHONE_STATE: "meeting_microphone_state_preference",
    SPEED_TEST_CACHE: "meeting_speed_test_cache",
}

export const CALL_SOUND_FILES = {
    CALL_END: '/sounds/call-end.mp3',
    CALL_ENTER: '/sounds/call-enter.mp3',
    SOUND_TEST: '/sounds/sound-test.mp3',
    MESSAGE_RECEIVED: '/sounds/message-received.mp3',
};


//Parameters needed for meeting page to load
export const MEETING_PAGE_QUERY_PARAMS = {
    AUTO_JOIN: "auto_join",
    PARTICIPANT_ID: "participantId",
    PASSWORD: "password",
};
