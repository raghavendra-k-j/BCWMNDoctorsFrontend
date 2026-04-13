// ─────────────────────────────────────────────────────────────────────────────
// Translation Keys for Transcribe Feature
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Translation keys for recording errors.
 * Use with t(key) from react-i18next.
 */
export const RecordingErrorKeys = {
    microphoneBlocked: {
        message: "recording.errors.microphoneBlocked.message",
        description: "recording.errors.microphoneBlocked.description",
    },
    microphoneFailed: {
        message: "recording.errors.microphoneFailed.message",
        description: "recording.errors.microphoneFailed.description",
    },
    startFailed: {
        message: "recording.errors.startFailed.message",
        description: "recording.errors.startFailed.description",
    },
    recordingError: {
        message: "recording.errors.recordingError.message",
        description: "recording.errors.recordingError.description",
    },
    noAudio: {
        message: "recording.errors.noAudio.message",
        description: "recording.errors.noAudio.description",
    },
    tooShort: {
        message: "recording.errors.tooShort.message",
        description: "recording.errors.tooShort.description",
    },
} as const;

/**
 * Translation keys for recording actions/labels.
 */
export const RecordingActionKeys = {
    start: "recording.actions.start",
    pause: "recording.actions.pause",
    resume: "recording.actions.resume",
    stop: "recording.actions.stop",
    discard: "recording.actions.discard",
    retry: "recording.actions.retry",
    errorInfo: "recording.actions.errorInfo",
} as const;

/**
 * Translation keys for recording status.
 */
export const RecordingStatusKeys = {
    processing: "recording.status.processing",
    error: "recording.status.error",
} as const;

export const TranscriptionFeedbackKeys = {
    noChange: {
        title: "feedback.noChange.title",
        description: "feedback.noChange.description",
        actionLabel: "feedback.noChange.actionLabel",
    },
    noVoice: {
        title: "feedback.noVoice.title",
        description: "feedback.noVoice.description",
    },
    contentMismatch: {
        title: "feedback.contentMismatch.title",
        description: "feedback.contentMismatch.description",
    },
} as const;
