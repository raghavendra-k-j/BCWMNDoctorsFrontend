import { z } from "zod";
import type { JsonObject } from "@/core/types/json";

// ─────────────────────────────────────────────────────────────────────────────
// Transcription Policy
// ─────────────────────────────────────────────────────────────────────────────

export const TranscriptionPolicySchema = z.object({
    enabled: z.boolean(),
    maxFileSizeMB: z.number(),
    minDurationSeconds: z.number(),
    maxDurationSeconds: z.number(),
});

export type TranscriptionPolicy = z.infer<typeof TranscriptionPolicySchema>;

export function parseTranscriptionPolicy(data: unknown): TranscriptionPolicy {
    return TranscriptionPolicySchema.parse(data);
}

// ─────────────────────────────────────────────────────────────────────────────
// Transcription Response
// ─────────────────────────────────────────────────────────────────────────────

// Simplified schema for JsonObject to avoid complex recursive type issues
// We trust the backend to return a valid JSON object for the 'data' field
const JsonObjectSchema = z.record(z.string(), z.any()); 

export const TranscriptionResponseSchema = z.object({
    data: JsonObjectSchema.optional().default({}),
    noVoiceDetected: z.boolean().default(false),
    contentMismatch: z.boolean().default(false),
});

export type TranscriptionResponse = z.infer<typeof TranscriptionResponseSchema> & { data: JsonObject };

export function parseTranscriptionResponse(data: unknown): TranscriptionResponse {
    return TranscriptionResponseSchema.parse(data);
}
