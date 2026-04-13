import type { AppError } from "@/core/error/app-error";
import type { JsonObject } from "@/core/types/json";
import type { ResEither } from "@/core/utils/res-either";

// ─────────────────────────────────────────────────────────────────────────────
// Transcription Result
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The standardized result returned by any Transcriber implementation.
 * Contains the transcribed data as a JSON object.
 */
export interface TranscribeResult {
    readonly data: JsonObject;
    readonly noVoiceDetected: boolean;
    readonly contentMismatch: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Transcription Input
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Input parameters for the transcribe method.
 */
export interface TranscribeInput {
    /** The audio blob to transcribe (typically audio/wav format) */
    audio: Blob;
    
    /** 
     * Prompt/context to guide the transcription.
     * This could be system instructions, schema hints, or context.
     */
    prompt: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Transcriber Interface
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Interface for audio transcription services.
 * 
 * Implementations should handle:
 * - Audio blob processing
 * - API calls to transcription services
 * - Converting transcription to structured JSON
 * 
 * @example
 * ```typescript
 * class OpenAITranscriber implements Transcriber {
 *     async transcribe(input: TranscribeInput): Promise<ResEither<AppError, TranscribeResult>> {
 *         // Call OpenAI Whisper API with input.audio
 *         // Use input.prompt for additional context
 *         // Parse and structure the result
 *         return ResEither.data({ data: structuredResult });
 *     }
 * }
 * ```
 */
export interface Transcriber {
    /**
     * Transcribes an audio blob and returns structured JSON data.
     * 
     * @param input - The transcription input containing audio and optional prompt
     * @returns A promise resolving to either an error or the transcription result
     */
    transcribe(input: TranscribeInput): Promise<ResEither<AppError, TranscribeResult>>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Prompt Provider
// ─────────────────────────────────────────────────────────────────────────────

/**
 * A prompt can be either a static string or a function that returns a string.
 * The function variant allows for dynamic prompts based on current state.
 */
export type PromptProvider = string | (() => string);

/**
 * Resolves a PromptProvider to its string value.
 */
export function resolvePrompt(provider: PromptProvider): string;
export function resolvePrompt(provider: PromptProvider | undefined): string | undefined;
export function resolvePrompt(provider: PromptProvider | undefined): string | undefined {
    if (provider === undefined) return undefined;
    if (typeof provider === "function") return provider();
    return provider;
}
