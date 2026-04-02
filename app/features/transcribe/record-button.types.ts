import type { AppError } from "@/core/error/app-error";
import type { Transcriber, TranscribeResult, PromptProvider } from "./transcriber";

export type RecordButtonStatus = "idle" | "recording" | "paused" | "processing" | "error";
export type RecordButtonCompletion = "success" | "error";

// ─────────────────────────────────────────────────────────────────────────────
// Callback Types
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Error handler with retry and discard options.
 */
export interface TranscriptionErrorHandler {
    error: AppError;
    retry: () => void;
    discard: () => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Store Configuration
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Configuration for the RecordButtonStore.
 */
export interface RecordButtonConfig {
    /** The transcriber implementation to use. Defaults to BackendTranscriber. */
    transcriber?: Transcriber;
    
    /**
     * Prompt/context to pass to the transcriber.
     * Can be a static string or a function returning a string for dynamic prompts.
     * 
     * @example
     * // Static prompt
     * prompt: "Extract patient vitals from the audio"
     * 
     * // Dynamic prompt based on current form state
     * prompt: () => `Fill in the ${currentField} field`
     */
    prompt: PromptProvider;
    
    /** Maximum recording duration in seconds. Defaults to 120 (2 minutes) */
    maxDurationSeconds?: number;
    
    /** Minimum recording duration in seconds. Defaults to 2 */
    minDurationSeconds?: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Store Callbacks
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Callbacks for RecordButton events.
 */
export interface RecordButtonCallbacks {
    /** Called when transcription completes successfully */
    onResult?: (result: TranscribeResult) => void;

    /** Called when any error occurs (recording or transcription) */
    onError?: (error: AppError) => void;

    /** Called to show an error toast for transcription errors */
    onErrorToast?: (error: AppError) => void;

    /** Called with retry/discard options when transcription fails */
    onTranscriptionError?: (handler: TranscriptionErrorHandler) => void;

    /** Called when recording state changes (active/inactive) */
    onStateChange?: (isActive: boolean) => void;

    /** Called when the button transitions between idle/recording/paused/processing/error */
    onStatusChange?: (status: RecordButtonStatus) => void;

    /** Called when a completion attempt succeeds or fails */
    onCompletionChange?: (completion: RecordButtonCompletion) => void;

    /** Called when max recording duration is reached */
    onMaxDurationReached?: () => void;

    /** Called when user tries to resume but max duration was reached */
    onResumeBlocked?: () => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Ref Handle
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Imperative handle exposed by RecordButton via forwardRef.
 * Allows parent components to control the recording externally.
 */
export interface RecordButtonRef {
    /** Stops the active recording and submits it for transcription */
    stop: () => void;
    /** Cancels or discards the current recording/transcription state */
    cancel: () => void;
    /** Retries the last failed transcription attempt */
    retry: () => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Component Props
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Props for the RecordButton component.
 */
export interface RecordButtonProps extends RecordButtonConfig, RecordButtonCallbacks {}
