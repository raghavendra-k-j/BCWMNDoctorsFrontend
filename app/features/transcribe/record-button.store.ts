import { AppError } from "@/core/error/app-error";
import { parseApiError } from "@/infra/api/api-error-utils";
import type { TFunction } from "i18next";
import { makeAutoObservable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { AudioAnalyzer, type AudioLevelData } from "./audio-analyzer";
import { AudioRecorder } from "./audio-recorder";
import { BackendTranscriber } from "./backend-transcriber";
import { DEFAULT_MAX_DURATION_SECONDS, DEFAULT_MIN_DURATION_SECONDS } from "./constants";
import { ProcessingState } from "./processing-state";
import type { RecordButtonCallbacks, RecordButtonConfig, RecordButtonStatus } from "./record-button.types";
import { isRecordingActive, isRecordingIdle, isRecordingPaused, isRecordingRecording, RecordingState } from "./recording-state";
import { showContentMismatchWarning, showNoVoiceDetectedWarning } from "./toast";
import type { PromptProvider, Transcriber } from "./transcriber";
import { resolvePrompt } from "./transcriber";
import { TranscriberErrorKeys } from "./translation-keys";
import { toAppError } from "@/core/error/app-error-factory";

// ─────────────────────────────────────────────────────────────────────────────
// Context
// ─────────────────────────────────────────────────────────────────────────────

export const RecordButtonContext = createContext<RecordButtonStore | null>(null);

export function useRecordButtonStore(): RecordButtonStore {
    const context = useContext(RecordButtonContext);
    if (!context) {
        throw new Error("useRecordButtonStore must be used within RecordButtonContext.Provider");
    }
    return context;
}

// ─────────────────────────────────────────────────────────────────────────────
// Store
// ─────────────────────────────────────────────────────────────────────────────

/**
 * MobX store managing the RecordButton state and logic.
 * 
 * Responsibilities:
 * - Recording lifecycle (start, pause, resume, stop, cancel)
 * - Timer management
 * - Transcription coordination
 * - State transitions
 */
export class RecordButtonStore {
    
    // ─────────────────────────────────────────────────────────────────────────
    // Observable State
    // ─────────────────────────────────────────────────────────────────────────
    
    public readonly t: TFunction;
    recordingState: RecordingState = RecordingState.IDLE;
    processingState: ProcessingState = ProcessingState.idle();
    elapsedSeconds: number = 0;

    /** Real-time audio level data for visualization */
    audioData: AudioLevelData = { level: 0, lowBand: 0, midBand: 0, highBand: 0, peak: 0 };

    /** Flag to indicate max duration was reached - prevents resume */
    isMaxDurationReached: boolean = false;

    // ─────────────────────────────────────────────────────────────────────────
    // Private Members
    // ─────────────────────────────────────────────────────────────────────────
    
    private readonly transcriber: Transcriber;
    private readonly promptProvider: PromptProvider;
    private readonly maxDurationSeconds: number;
    private readonly minDurationSeconds: number;
    private readonly callbacks: RecordButtonCallbacks;
    
    private readonly audioRecorder: AudioRecorder;
    private readonly audioAnalyzer: AudioAnalyzer;
    private timerInterval: ReturnType<typeof setInterval> | null = null;
    private isCancelled: boolean = false;
    private currentAudioBlob: Blob | null = null;
    private activeTranscriptionId: number | null = null;
    private transcriptionSequence: number = 0;
    private lastNotifiedStatus: RecordButtonStatus | null = null;
    private lastNotifiedIsActive: boolean | null = null;

    // ─────────────────────────────────────────────────────────────────────────
    // Constructor
    // ─────────────────────────────────────────────────────────────────────────

    constructor(t: TFunction, config: RecordButtonConfig, callbacks: RecordButtonCallbacks = {}) {
        this.t = t;
        this.transcriber = config.transcriber ?? new BackendTranscriber();
        this.promptProvider = config.prompt;
        this.maxDurationSeconds = config.maxDurationSeconds ?? DEFAULT_MAX_DURATION_SECONDS;
        this.minDurationSeconds = config.minDurationSeconds ?? DEFAULT_MIN_DURATION_SECONDS;
        this.callbacks = callbacks;
        
        // Initialize audio recorder and analyzer
        this.audioRecorder = new AudioRecorder();
        this.audioAnalyzer = new AudioAnalyzer();
        this.setupAudioRecorderCallbacks();

        makeAutoObservable(this, {
            // Mark private methods as non-observable actions
        });
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Computed Properties
    // ─────────────────────────────────────────────────────────────────────────

    get isIdle(): boolean {
        return isRecordingIdle(this.recordingState) && this.processingState.isIdle;
    }

    get isRecording(): boolean {
        return isRecordingRecording(this.recordingState);
    }

    get isPaused(): boolean {
        return isRecordingPaused(this.recordingState);
    }

    get isActive(): boolean {
        return isRecordingActive(this.recordingState);
    }

    get isProcessing(): boolean {
        return this.processingState.isProcessing;
    }

    get isError(): boolean {
        return this.processingState.isError;
    }

    get error(): AppError | null {
        return this.processingState.error;
    }

    get isBusy(): boolean {
        return this.isActive || this.isProcessing;
    }

    get status(): RecordButtonStatus {
        if (this.processingState.isProcessing) {
            return "processing";
        }
        if (this.processingState.isError) {
            return "error";
        }
        if (this.isRecording) {
            return "recording";
        }
        if (this.isPaused) {
            return "paused";
        }
        return "idle";
    }

    get formattedElapsedTime(): string {
        return this.formatTime(this.elapsedSeconds);
    }

    get formattedMaxTime(): string {
        return this.formatTime(this.maxDurationSeconds);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Public Actions
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Starts a new recording session.
     */
    start = async (): Promise<void> => {
        if (!isRecordingIdle(this.recordingState) || this.processingState.isProcessing) {
            return;
        }

        this.isCancelled = false;
        this.isMaxDurationReached = false;
        this.currentAudioBlob = null;

        const result = await this.audioRecorder.start();
        if (result.isError()) {
            this.handleError(result.getError());
        }
    };

    /**
     * Pauses the current recording.
     */
    pause = (): void => {
        if (isRecordingRecording(this.recordingState)) {
            this.audioRecorder.pause();
        }
    };

    /**
     * Resumes a paused recording.
     * Blocked if max duration was reached.
     */
    resume = (): void => {
        // Block resume if max duration was reached
        if (this.isMaxDurationReached) {
            this.callbacks.onResumeBlocked?.();
            return;
        }
        if (isRecordingPaused(this.recordingState)) {
            this.audioRecorder.resume();
        }
    };

    /**
     * Stops the recording and initiates transcription.
     */
    stop = (): void => {
        if (isRecordingActive(this.recordingState)) {
            this.audioRecorder.stop();
        }
    };

    /**
     * Cancels the current recording and discards all data.
     */
    cancel = (): void => {
        this.isCancelled = true;

        if (isRecordingActive(this.recordingState)) {
            this.audioRecorder.cancel();
        } else {
            this.abandonCurrentTranscription();
        }

        this.reset();
    };

    /**
     * Retries transcription using the stored audio blob.
     */
    retry = (): void => {
        if (this.processingState.isProcessing) return;
        if (this.currentAudioBlob) {
            this.transcribe(this.currentAudioBlob);
        } else {
            this.reset();
        }
    };

    /**
     * Discards the current error and resets to idle.
     */
    discard = (): void => {
        this.abandonCurrentTranscription();
        this.reset();
    };

    /**
     * Cleans up resources when the component unmounts.
     */
    dispose = (): void => {
        if (!this.isIdle) {
            this.cancel();
            return;
        }

        this.clearTimer();
        this.audioAnalyzer.disconnect();
    };

    // ─────────────────────────────────────────────────────────────────────────
    // Private Methods
    // ─────────────────────────────────────────────────────────────────────────

    private setupAudioRecorderCallbacks(): void {
        this.audioRecorder.setCallbacks({
            onStart: () => this.onRecordingStart(),
            onPause: () => this.onRecordingPause(),
            onResume: () => this.onRecordingResume(),
            onStop: (blob) => this.onRecordingStop(blob),
            onError: (error) => this.handleError(error),
            onStreamAcquired: (stream) => this.onStreamAcquired(stream),
        });
    }

    private onStreamAcquired(stream: MediaStream): void {
        this.audioAnalyzer.connect(stream, (data) => {
            runInAction(() => {
                this.audioData = data;
            });
        });
    }

    private onRecordingStart(): void {
        runInAction(() => {
            this.recordingState = RecordingState.RECORDING;
            this.elapsedSeconds = 0;
        });
        this.startTimer();
        this.notifyStatusChange();
    }

    private onRecordingPause(): void {
        runInAction(() => {
            this.recordingState = RecordingState.PAUSED;
            this.audioData = { level: 0, lowBand: 0, midBand: 0, highBand: 0, peak: 0 };
        });
        this.clearTimer();
        this.notifyStatusChange();
    }

    private onRecordingResume(): void {
        runInAction(() => {
            this.recordingState = RecordingState.RECORDING;
        });
        this.startTimer();
        this.notifyStatusChange();
    }

    private onRecordingStop(audioBlob: Blob): void {
        this.clearTimer();
        
        runInAction(() => {
            this.recordingState = RecordingState.IDLE;
        });

        if (this.isCancelled) {
            this.reset();
            return;
        }

        // Validate recording
        if (audioBlob.size === 0) {
            this.handleError(new AppError({
                message: this.t(TranscriberErrorKeys.noAudio.message),
                description: this.t(TranscriberErrorKeys.noAudio.description),
            }));
            return;
        }

        if (this.elapsedSeconds < this.minDurationSeconds) {
            this.handleError(new AppError({
                message: this.t(TranscriberErrorKeys.tooShort.message),
                description: this.t(TranscriberErrorKeys.tooShort.description, { minSeconds: this.minDurationSeconds }),
            }));
            return;
        }

        this.currentAudioBlob = audioBlob;
        this.transcribe(audioBlob);
    }

    private async transcribe(audioBlob: Blob): Promise<void> {
        const transcriptionId = ++this.transcriptionSequence;
        this.activeTranscriptionId = transcriptionId;

        runInAction(() => {
            this.processingState = ProcessingState.processing();
        });
        this.notifyStatusChange();

        try {
            const prompt = resolvePrompt(this.promptProvider);
            const result = await this.transcriber.transcribe({ audio: audioBlob, prompt });

            if (!this.isTranscriptionStillActive(transcriptionId)) {
                return;
            }

            if (result.isError()) {
                this.handleTranscriptionError(result.getError());
                return;
            }

            const transcribeResult = result.getData();

            if (transcribeResult.noVoiceDetected) {
                showNoVoiceDetectedWarning();
                this.callbacks.onCompletionChange?.("success");
                this.reset();
                return;
            }

            if (transcribeResult.contentMismatch) {
                showContentMismatchWarning();
                this.callbacks.onCompletionChange?.("success");
                this.reset();
                return;
            }

            runInAction(() => {
                this.processingState = ProcessingState.success(transcribeResult);
            });

            this.callbacks.onResult?.(transcribeResult);
            this.callbacks.onCompletionChange?.("success");

            // Reset after successful transcription
            this.reset();
        } catch (error) {
            if (!this.isTranscriptionStillActive(transcriptionId)) {
                return;
            }

            const appError = toAppError(error);
            this.handleTranscriptionError(appError);
        }
    }

    private handleTranscriptionError(error: AppError): void {
        runInAction(() => {
            this.processingState = ProcessingState.failure(error);
        });
        this.notifyStatusChange();

        // Show error toast automatically
        this.callbacks.onErrorToast?.(error);

        // Delegate to external handler if provided
        if (this.callbacks.onTranscriptionError) {
            this.callbacks.onTranscriptionError({
                error,
                retry: () => this.retry(),
                discard: () => this.discard(),
            });
        }

        this.callbacks.onCompletionChange?.("error");
        // Do NOT reset — keep error state visible for built-in retry UI
    }

    private handleError(error: AppError): void {
        this.callbacks.onError?.(error);
        this.callbacks.onCompletionChange?.("error");
        this.reset();
    }

    private reset(): void {
        this.clearTimer();
        this.audioAnalyzer.disconnect();
        this.activeTranscriptionId = null;
        runInAction(() => {
            this.recordingState = RecordingState.IDLE;
            this.processingState = ProcessingState.idle();
            this.elapsedSeconds = 0;
            this.audioData = { level: 0, lowBand: 0, midBand: 0, highBand: 0, peak: 0 };
            this.isMaxDurationReached = false;
        });
        this.isCancelled = false;
        this.currentAudioBlob = null;
        this.notifyStatusChange();
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Timer Management
    // ─────────────────────────────────────────────────────────────────────────

    private abandonCurrentTranscription(): void {
        this.activeTranscriptionId = null;
    }

    private isTranscriptionStillActive(transcriptionId: number): boolean {
        return this.activeTranscriptionId === transcriptionId;
    }

    private notifyStatusChange(): void {
        const nextStatus = this.status;
        if (this.lastNotifiedStatus !== nextStatus) {
            this.lastNotifiedStatus = nextStatus;
            this.callbacks.onStatusChange?.(nextStatus);
        }

        const isActive = nextStatus === "recording" || nextStatus === "paused" || nextStatus === "processing";
        if (this.lastNotifiedIsActive !== isActive) {
            this.lastNotifiedIsActive = isActive;
            this.callbacks.onStateChange?.(isActive);
        }
    }

    private startTimer(): void {
        this.clearTimer();
        this.timerInterval = setInterval(() => {
            runInAction(() => {
                this.elapsedSeconds += 1;
            });

            if (this.elapsedSeconds >= this.maxDurationSeconds) {
                // Pause instead of stop, set flag to block resume
                runInAction(() => {
                    this.isMaxDurationReached = true;
                });
                this.pause();
                this.callbacks.onMaxDurationReached?.();
            }
        }, 1000);
    }

    private clearTimer(): void {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Utility Methods
    // ─────────────────────────────────────────────────────────────────────────

    private formatTime(seconds: number): string {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
}
