// Component
export { RecordButton } from "./record-button";

// Types
export type {
    RecordButtonProps,
    RecordButtonConfig,
    RecordButtonCallbacks,
    RecordButtonCompletion,
    RecordButtonRef,
    RecordButtonStatus,
    TranscriptionErrorHandler,
} from "./record-button.types";
export type { Transcriber, TranscribeResult, TranscribeInput, PromptProvider } from "./transcriber";
export { resolvePrompt } from "./transcriber";

// State Types
export { RecordingState, isRecordingIdle, isRecordingRecording, isRecordingPaused, isRecordingActive } from "./recording-state";
export { ProcessingState, ProcessingStatus } from "./processing-state";

// Audio Recorder
export { AudioRecorder } from "./audio-recorder";
export { AudioAnalyzer } from "./audio-analyzer";
export { BackendTranscriber } from "./backend-transcriber";
export type { AudioRecorderConfig, AudioRecorderCallbacks } from "./audio-recorder";
export type { AudioLevelData } from "./audio-analyzer";

export { TranscriberErrorKeys } from "./translation-keys";
