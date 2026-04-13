export const MEETING_CONST = {

    // Interval for heartbeat with server
    HEARTBEAT_INTERVAL: 5000, // 5 seconds

    // Time alone before showing warning modal and auto-leaving the meeting
    ALONE_WARNING_TIME: 3 * 60 * 1000, // 3 minutes
    ALONE_AUTO_LEAVE_TIME: 5 * 60 * 1000, // 5 minutes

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
        DEFAULT_WIDTH: 200,
        DEFAULT_HEIGHT: 200,
        EDGE_PADDING: 20,
    },

    // Polling interval for checking active meeting and ongoing appointment
    RECOMMENDATION_POLL_INTERVAL: 10 * 1000, // 10 seconds
    
    // Toast durations (ms) for participant join/leave notifications when minimized
    PARTICIPANT_JOINED_TOAST_DURATION: 2000,
    PARTICIPANT_LEFT_TOAST_DURATION: 2000,
};

export const MEETING_ERROR_CODES = {
    MEETING_SESSION_TOKEN_NOT_FOUND: "MEETING_SESSION_TOKEN_NOT_FOUND",
    MEETING_APPT_COMPLETED: "MEETING_APPT_COMPLETED",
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
