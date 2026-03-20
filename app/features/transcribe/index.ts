// ─────────────────────────────────────────────────────────────────────────────
// Transcribe Feature - Public API
// ─────────────────────────────────────────────────────────────────────────────

// Component
export { RecordButton } from "./record-button";

// Types
export type { RecordButtonProps, RecordButtonConfig, RecordButtonCallbacks, TranscriptionErrorHandler, RecordButtonRef } from "./record-button.types";
export type { Transcriber, TranscribeResult, TranscribeInput, PromptProvider } from "./transcriber";
export { resolvePrompt } from "./transcriber";

// State Types (for advanced usage)
export { RecordingState, isRecordingIdle, isRecordingRecording, isRecordingPaused, isRecordingActive } from "./recording-state";
export { ProcessingState, ProcessingStatus } from "./processing-state";

// Audio Recorder (for custom implementations)
export { AudioRecorder } from "./audio-recorder";
export { AudioAnalyzer } from "./audio-analyzer";
export { BackendTranscriber } from "./backend-transcriber";
export type { AudioRecorderConfig, AudioRecorderCallbacks } from "./audio-recorder";
export type { AudioLevelData } from "./audio-analyzer";

// Translation Keys (for error message translation)
export { RecordingErrorKeys, RecordingActionKeys, RecordingStatusKeys } from "./translation-keys";

// Global Transcriber
export { GlobalTranscriberProvider, useGlobalTranscriber, GlobalRecordButton } from "./global";
export type { RegisteredForm, FormRegistrationParams, FormDataHandler, FormPromptProvider, UnregisterForm } from "./global";

