import type { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { ApiError } from "@/infra/api/api-error";
import { parseApiError } from "@/infra/api/api-error-utils";
import { 
    getTranscriptionPolicyEndpoint, 
    transcribeEndpoint 
} from "@/features/shared/endpoints/transcription";
import { 
    parseTranscriptionPolicy, 
    parseTranscriptionResponse, 
    type TranscriptionPolicy, 
    type TranscriptionResponse 
} from "./models";

/**
 * Maps audio MIME types to file extensions.
 * Supported formats: wav, mp3, aiff, aac, ogg, flac
 */
function getExtensionFromMimeType(mimeType: string): string {
    const mimeToExt: Record<string, string> = {
        "audio/wav": "wav",
        "audio/wave": "wav",
        "audio/x-wav": "wav",
        "audio/mp3": "mp3",
        "audio/mpeg": "mp3",
        "audio/aiff": "aiff",
        "audio/x-aiff": "aiff",
        "audio/aac": "aac",
        "audio/mp4": "aac",
        "audio/ogg": "ogg",
        "audio/flac": "flac",
        "audio/x-flac": "flac",
    };
    
    return mimeToExt[mimeType] || "wav";
}

/**
 * Service for handling transcription-related API calls.
 */
export class TranscriptionService {
    
    /**
     * Retrieves the current transcription policy/configuration.
     */
    static async getPolicy(): Promise<ResEither<AppError, TranscriptionPolicy>> {
        try {
            const response = await api.client.get(getTranscriptionPolicyEndpoint);
            const data = parseTranscriptionPolicy(response.data);
            return ResEither.data(data);
        } catch (error) {
            logger.error("Failed to get transcription policy:", error);
            const appError = parseApiError(error);
            return ResEither.error(appError);
        }
    }

    /**
     * Uploads an audio file for transcription.
     * 
     * @param params.audioBlob The audio file/blob to transcribe.
     * @param params.prompt Prompt or context for the transcription.
     * @param params.apiKey Optional Google Gemini API key. If provided, bypasses server's default key.
     */
    static async transcribe(params: {
        audioBlob: Blob; 
        prompt: string;
        apiKey?: string;
    }): Promise<ResEither<AppError, TranscriptionResponse>> {
        try {
            const formData = new FormData();
            // Determine file extension from MIME type
            const extension = getExtensionFromMimeType(params.audioBlob.type);
            const filename = `recording.${extension}`;
            
            // Append audio file. 'audioFile' key matches API spec.
            formData.append("audioFile", params.audioBlob, filename);
            formData.append("prompt", params.prompt);

            // Include client-provided API key if available
            if (params.apiKey) {
                formData.append("apiKey", params.apiKey);
            }

            const response = await api.client.post(transcribeEndpoint, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            const data = parseTranscriptionResponse(response.data);
            return ResEither.data(data);
        } catch (error) {
            logger.error("Failed to transcribe audio:", error);
            const appError = parseApiError(error);
            if (appError instanceof ApiError && appError.statusCode === 0) {
                return ResEither.error(new ApiError({
                    message: "No Internet Connection",
                    description: "Your device couldn't reach the server, and your internet connection may be offline. Please check your connection and try again.",
                    statusCode: 0,
                }));
            }
            return ResEither.error(appError);
        }
    }
}
