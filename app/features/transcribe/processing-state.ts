import type { AppError } from "@/core/error/app-error";
import type { TranscribeResult } from "./transcriber";

// ─────────────────────────────────────────────────────────────────────────────
// Processing State
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Status of the transcription processing.
 */
export enum ProcessingStatus {
    /** No processing in progress */
    IDLE = "idle",
    /** Transcription is in progress */
    PROCESSING = "processing",
    /** Transcription completed successfully */
    SUCCESS = "success",
    /** Transcription failed */
    ERROR = "error",
}

/**
 * Immutable state representing the transcription processing status.
 */
export class ProcessingState {
    
    private constructor(
        public readonly status: ProcessingStatus,
        public readonly result: TranscribeResult | null = null,
        public readonly error: AppError | null = null,
    ) {}

    // ─────────────────────────────────────────────────────────────────────────
    // Factory Methods
    // ─────────────────────────────────────────────────────────────────────────

    static idle(): ProcessingState {
        return new ProcessingState(ProcessingStatus.IDLE);
    }

    static processing(): ProcessingState {
        return new ProcessingState(ProcessingStatus.PROCESSING);
    }

    static success(result: TranscribeResult): ProcessingState {
        return new ProcessingState(ProcessingStatus.SUCCESS, result);
    }

    static failure(error: AppError): ProcessingState {
        return new ProcessingState(ProcessingStatus.ERROR, null, error);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // State Queries
    // ─────────────────────────────────────────────────────────────────────────

    get isIdle(): boolean {
        return this.status === ProcessingStatus.IDLE;
    }

    get isProcessing(): boolean {
        return this.status === ProcessingStatus.PROCESSING;
    }

    get isSuccess(): boolean {
        return this.status === ProcessingStatus.SUCCESS;
    }

    get isError(): boolean {
        return this.status === ProcessingStatus.ERROR;
    }
}
