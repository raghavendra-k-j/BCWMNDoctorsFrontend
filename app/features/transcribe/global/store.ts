import { makeAutoObservable, runInAction } from "mobx";
import { AppError } from "@/core/error/app-error";
import { AudioRecorder } from "../audio-recorder";
import { AudioAnalyzer, type AudioLevelData } from "../audio-analyzer";
import { RecordingState, isRecordingIdle, isRecordingRecording, isRecordingPaused, isRecordingActive } from "../recording-state";
import { ProcessingState } from "../processing-state";
import { RecordingErrorKeys } from "../translation-keys";
import { BackendTranscriber } from "../backend-transcriber";
import type { RegisteredForm, GlobalTranscriberContextValue } from "./types";
import { DEFAULT_MAX_DURATION_SECONDS, DEFAULT_MIN_DURATION_SECONDS } from "../constants";

// ─────────────────────────────────────────────────────────────────────────────
// Store
// ─────────────────────────────────────────────────────────────────────────────

/**
 * MobX store managing the global transcriber state and logic.
 * 
 * Responsibilities:
 * - Recording lifecycle (start, pause, resume, stop, cancel)
 * - Form selection when multiple forms are registered
 * - Timer management
 * - Transcription coordination
 */
export class GlobalTranscriberStore {
    
    // ─────────────────────────────────────────────────────────────────────────
    // Observable State
    // ─────────────────────────────────────────────────────────────────────────
    
    recordingState: RecordingState = RecordingState.IDLE;
    processingState: ProcessingState = ProcessingState.idle();
    elapsedSeconds: number = 0;

    /** Real-time audio level data for visualization */
    audioData: AudioLevelData = { level: 0, lowBand: 0, midBand: 0, highBand: 0, peak: 0 };

    /** Currently selected form for recording */
    selectedForm: RegisteredForm | null = null;

    /** Whether the form selector popover is open */
    isFormSelectorOpen: boolean = false;

    /** Flag to indicate max duration was reached - prevents resume */
    isMaxDurationReached: boolean = false;

    // ─────────────────────────────────────────────────────────────────────────
    // Private Members
    // ─────────────────────────────────────────────────────────────────────────
    
    private readonly transcriber = new BackendTranscriber();
    private readonly maxDurationSeconds = DEFAULT_MAX_DURATION_SECONDS;
    private readonly minDurationSeconds = DEFAULT_MIN_DURATION_SECONDS;
    
    private readonly audioRecorder: AudioRecorder;
    private readonly audioAnalyzer: AudioAnalyzer;
    private readonly context: GlobalTranscriberContextValue;
    private timerInterval: ReturnType<typeof setInterval> | null = null;
    private isCancelled: boolean = false;

    private onErrorCallback?: (error: AppError) => void;
    private onMaxDurationReachedCallback?: () => void;
    private onResumeBlockedCallback?: () => void;

    // ─────────────────────────────────────────────────────────────────────────
    // Constructor
    // ─────────────────────────────────────────────────────────────────────────

    constructor(context: GlobalTranscriberContextValue) {
        this.context = context;
        this.audioRecorder = new AudioRecorder();
        this.audioAnalyzer = new AudioAnalyzer();
        this.setupAudioRecorderCallbacks();

        makeAutoObservable(this);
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

    get isBusy(): boolean {
        return this.isActive || this.isProcessing;
    }

    get formattedElapsedTime(): string {
        return this.formatTime(this.elapsedSeconds);
    }

    get formattedMaxTime(): string {
        return this.formatTime(this.maxDurationSeconds);
    }
    
    get registeredForms(): RegisteredForm[] {
        return this.context.getRegisteredForms();
    }
    
    get hasRegisteredForms(): boolean {
        return this.context.getRegisteredFormsCount() > 0;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Public Actions
    // ─────────────────────────────────────────────────────────────────────────
    
    /**
     * Sets the error callback for handling errors.
     */
    setOnError = (callback: (error: AppError) => void): void => {
        this.onErrorCallback = callback;
    };

    /**
     * Sets the callback for when max duration is reached.
     */
    setOnMaxDurationReached = (callback: () => void): void => {
        this.onMaxDurationReachedCallback = callback;
    };

    /**
     * Sets the callback for when resume is blocked.
     */
    setOnResumeBlocked = (callback: () => void): void => {
        this.onResumeBlockedCallback = callback;
    };

    /**
     * Handles mic button click logic:
     * - 0 forms: Shows error
     * - 1 form: Starts recording immediately
     * - 2+ forms: Opens form selector
     */
    handleMicClick = (): void => {
        const forms = this.context.getRegisteredForms();
        
        if (forms.length === 0) {
            this.handleError(new AppError({
                message: "global.errors.noForms.message",
                description: "global.errors.noForms.description",
            }));
            return;
        }
        
        if (forms.length === 1) {
            this.selectFormAndStart(forms[0]);
            return;
        }
        
        // Multiple forms - open selector
        this.isFormSelectorOpen = true;
    };
    
    /**
     * Opens the form selector popover.
     */
    openFormSelector = (): void => {
        this.isFormSelectorOpen = true;
    };
    
    /**
     * Closes the form selector popover.
     */
    closeFormSelector = (): void => {
        this.isFormSelectorOpen = false;
    };
    
    /**
     * Selects a form and starts recording.
     */
    selectFormAndStart = async (form: RegisteredForm): Promise<void> => {
        this.selectedForm = form;
        this.isFormSelectorOpen = false;
        await this.start();
    };

    /**
     * Starts a new recording session.
     */
    start = async (): Promise<void> => {
        if (!isRecordingIdle(this.recordingState) || this.processingState.isProcessing) {
            return;
        }

        if (!this.selectedForm) {
            return;
        }

        this.isCancelled = false;
        this.isMaxDurationReached = false;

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
            this.onResumeBlockedCallback?.();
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
        this.audioRecorder.cancel();
        this.reset();
    };

    /**
     * Cleans up resources when the component unmounts.
     */
    dispose = (): void => {
        if (isRecordingActive(this.recordingState)) {
            this.cancel();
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
    }

    private onRecordingPause(): void {
        runInAction(() => {
            this.recordingState = RecordingState.PAUSED;
            this.audioData = { level: 0, lowBand: 0, midBand: 0, highBand: 0, peak: 0 };
        });
        this.clearTimer();
    }

    private onRecordingResume(): void {
        runInAction(() => {
            this.recordingState = RecordingState.RECORDING;
        });
        this.startTimer();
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
                message: RecordingErrorKeys.noAudio.message,
                description: RecordingErrorKeys.noAudio.description,
            }));
            return;
        }

        if (this.elapsedSeconds < this.minDurationSeconds) {
            this.handleError(new AppError({
                message: RecordingErrorKeys.tooShort.message,
                description: RecordingErrorKeys.tooShort.description,
            }));
            return;
        }

        this.transcribe(audioBlob);
    }

    private async transcribe(audioBlob: Blob): Promise<void> {
        if (!this.selectedForm) {
            return;
        }
        
        runInAction(() => {
            this.processingState = ProcessingState.processing();
        });

        try {
            const prompt = this.selectedForm.getPrompt();
            const result = await this.transcriber.transcribe({ audio: audioBlob, prompt });

            if (result.isError()) {
                this.handleError(result.getError());
                return;
            }

            const transcribeResult = result.getData();
            
            runInAction(() => {
                this.processingState = ProcessingState.success(transcribeResult);
            });

            // Send data to the selected form
            this.selectedForm.handleData(transcribeResult.data);
            
            // Reset after successful transcription
            this.reset();
        } catch (error) {
            const appError = AppError.fromAny(error);
            this.handleError(appError);
        }
    }

    private handleError(error: AppError): void {
        this.onErrorCallback?.(error);
        this.reset();
    }

    private reset(): void {
        this.clearTimer();
        this.audioAnalyzer.disconnect();
        runInAction(() => {
            this.recordingState = RecordingState.IDLE;
            this.processingState = ProcessingState.idle();
            this.elapsedSeconds = 0;
            this.audioData = { level: 0, lowBand: 0, midBand: 0, highBand: 0, peak: 0 };
            this.selectedForm = null;
            this.isFormSelectorOpen = false;
            this.isMaxDurationReached = false;
        });
        this.isCancelled = false;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Timer Management
    // ─────────────────────────────────────────────────────────────────────────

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
                this.onMaxDurationReachedCallback?.();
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
