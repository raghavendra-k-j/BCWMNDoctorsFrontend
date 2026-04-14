import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { TranscriberErrorKeys } from "./translation-keys";

// ─────────────────────────────────────────────────────────────────────────────
// Audio Recorder Configuration
// ─────────────────────────────────────────────────────────────────────────────

export interface AudioRecorderConfig {
    /** MIME type for recording. Defaults to 'audio/wav' */
    mimeType?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Audio Recorder Events
// ─────────────────────────────────────────────────────────────────────────────

export interface AudioRecorderCallbacks {
    onStart?: () => void;
    onPause?: () => void;
    onResume?: () => void;
    onStop?: (audioBlob: Blob) => void;
    onError?: (error: AppError) => void;
    onDataAvailable?: (data: BlobPart) => void;
    /** Called when the media stream is acquired, useful for audio visualization */
    onStreamAcquired?: (stream: MediaStream) => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// Audio Recorder
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Encapsulates browser MediaRecorder API with proper lifecycle management.
 * Handles microphone permission, stream management, and audio chunk collection.
 * 
 * Note: Error messages use translation keys. The consumer should translate
 * error.message and error.description using the transcribe namespace.
 */
export class AudioRecorder {
    
    private stream: MediaStream | null = null;
    private recorder: MediaRecorder | null = null;
    private chunks: BlobPart[] = [];
    private readonly config: Required<AudioRecorderConfig>;
    private callbacks: AudioRecorderCallbacks = {};

    constructor(config: AudioRecorderConfig = {}) {
        this.config = {
            mimeType: config.mimeType ?? this.detectSupportedMimeType(),
        };
    }

    private detectSupportedMimeType(): string {
        const candidates = [
            "audio/wav",
            "audio/mp4",
            "audio/ogg",
            "audio/aac",
        ];

        for (const type of candidates) {
            if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(type)) {
                return type;
            }
        }
        
        // Default to wav format
        return "audio/wav";
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Public Methods
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Sets callbacks for recorder events.
     */
    setCallbacks(callbacks: AudioRecorderCallbacks): void {
        this.callbacks = callbacks;
    }

    /**
     * Requests microphone access and starts recording.
     */
    async start(): Promise<ResEither<AppError, void>> {
        const streamResult = await this.acquireStream();
        if (streamResult.isError()) {
            return ResEither.error(streamResult.getError());
        }

        this.stream = streamResult.getData();
        this.chunks = [];

        // Notify that stream is acquired for visualization
        this.callbacks.onStreamAcquired?.(this.stream);

        try {
            this.recorder = new MediaRecorder(this.stream, { 
                mimeType: this.config.mimeType 
            });
            this.attachRecorderEvents();
            this.recorder.start();
            return ResEither.data(undefined);
        } catch (error) {
            this.cleanup();
            return ResEither.error(new AppError({
                message: TranscriberErrorKeys.startFailed.message,
                description: TranscriberErrorKeys.startFailed.description,
                debugMessage: error instanceof Error ? error.message : String(error),
            }));
        }
    }

    /**
     * Pauses the current recording.
     */
    pause(): void {
        if (this.recorder?.state === "recording") {
            this.recorder.pause();
        }
    }

    /**
     * Resumes a paused recording.
     */
    resume(): void {
        if (this.recorder?.state === "paused") {
            this.recorder.resume();
        }
    }

    /**
     * Stops the recording and triggers onStop with the audio blob.
     */
    stop(): void {
        if (this.recorder && this.recorder.state !== "inactive") {
            this.recorder.stop();
        }
    }

    cancel(): void {
        if (this.recorder && this.recorder.state !== "inactive") {
            // Prevent onstop from firing after we cancel
            this.recorder.onstop = null;
            try {
                this.recorder.stop();
            } catch (e) {
                // Ignore errors if it's already stopping
            }
        }
        this.cleanup();
    }

    /**
     * Returns the current MediaRecorder state.
     */
    get state(): globalThis.RecordingState | null {
        return this.recorder?.state ?? null;
    }

    /**
     * Returns true if recorder is currently active.
     */
    get isActive(): boolean {
        return this.recorder?.state === "recording" || this.recorder?.state === "paused";
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Private Methods
    // ─────────────────────────────────────────────────────────────────────────

    private async acquireStream(): Promise<ResEither<AppError, MediaStream>> {
        try {
            // Check microphone permission status
            const permissionStatus = await navigator.permissions.query({ 
                name: "microphone" as PermissionName 
            });

            if (permissionStatus.state === "denied") {
                return ResEither.error(new AppError({
                    message: TranscriberErrorKeys.microphoneBlocked.message,
                    description: TranscriberErrorKeys.microphoneBlocked.description,
                }));
            }

            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            return ResEither.data(stream);
        } catch (error) {
            return ResEither.error(new AppError({
                message: TranscriberErrorKeys.microphoneFailed.message,
                description: TranscriberErrorKeys.microphoneFailed.description,
                debugMessage: error instanceof Error ? error.message : String(error),
            }));
        }
    }

    private attachRecorderEvents(): void {
        if (!this.recorder) return;

        this.recorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                this.chunks.push(event.data);
                this.callbacks.onDataAvailable?.(event.data);
            }
        };

        this.recorder.onstart = () => {
            this.callbacks.onStart?.();
        };

        this.recorder.onpause = () => {
            this.callbacks.onPause?.();
        };

        this.recorder.onresume = () => {
            this.callbacks.onResume?.();
        };

        this.recorder.onstop = () => {
            const audioBlob = new Blob(this.chunks, { type: this.config.mimeType });
            this.callbacks.onStop?.(audioBlob);
            this.cleanup();
        };

        this.recorder.onerror = (event) => {
            const error = new AppError({
                message: TranscriberErrorKeys.recordingError.message,
                description: TranscriberErrorKeys.recordingError.description,
                debugMessage: String(event),
            });
            this.callbacks.onError?.(error);
            this.cleanup();
        };
    }

    private cleanup(): void {
        // Stop all tracks on the stream
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }

        // Clear recorder reference
        this.recorder = null;
        this.chunks = [];
    }
}
