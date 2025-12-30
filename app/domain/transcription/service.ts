import type { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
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
     */
    static async transcribe(params: {
        audioBlob: Blob; 
        prompt: string;
    }): Promise<ResEither<AppError, TranscriptionResponse>> {
        try {
            const formData = new FormData();
            // Append audio file. 'audioFile' key matches API spec.
            // We append with a filename (e.g., 'recording.webm') so the server treats it as a file.
            formData.append("audioFile", params.audioBlob, "recording.webm");
            formData.append("prompt", params.prompt);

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
            return ResEither.error(appError);
        }
    }
}
