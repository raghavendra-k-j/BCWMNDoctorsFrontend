// ─────────────────────────────────────────────────────────────────────────────
// Recording State
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Possible states for the audio recorder.
 */
export enum RecordingState {
    /** Recorder is idle and ready to start */
    IDLE = "idle",
    /** Actively recording audio */
    RECORDING = "recording",
    /** Recording is paused */
    PAUSED = "paused",
}

// ─────────────────────────────────────────────────────────────────────────────
// State Query Functions
// ─────────────────────────────────────────────────────────────────────────────

export function isRecordingIdle(state: RecordingState): boolean {
    return state === RecordingState.IDLE;
}

export function isRecordingRecording(state: RecordingState): boolean {
    return state === RecordingState.RECORDING;
}

export function isRecordingPaused(state: RecordingState): boolean {
    return state === RecordingState.PAUSED;
}

/**
 * Returns true if the recorder is in an active state (recording or paused).
 */
export function isRecordingActive(state: RecordingState): boolean {
    return state === RecordingState.RECORDING || state === RecordingState.PAUSED;
}
