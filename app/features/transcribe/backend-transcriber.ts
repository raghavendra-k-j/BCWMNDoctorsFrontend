import type { AppError } from "@/core/error/app-error";
import { getCookieValue, parseCookies } from "@/core/utils/cookies";
import { ResEither } from "@/core/utils/res-either";
import { TranscriptionService } from "@/domain/transcription/service";
import type { Transcriber, TranscribeInput, TranscribeResult } from "./transcriber";

/**
 * A concrete implementation of Transcriber that uses the backend API.
 * 
 * For testing purposes, this transcriber can use a client-provided Gemini API key
 * from the cookie `gemini_api_key`. If set, it will be sent with requests to bypass
 * the server's default key.
 */
export class BackendTranscriber implements Transcriber {

    /**
     * Gets the Gemini API key from cookie (for testing only).
     * Set the cookie `gemini_api_key` in browser dev tools to use a custom key.
     */
    private getApiKey(): string | undefined {
        if (typeof document === 'undefined') return undefined;
        
        const cookies = parseCookies(document.cookie);
        return getCookieValue(cookies, 'gemini_api_key') || undefined;
    }
    
    /**
     * Transcribes audio using the backend transcription service.
     */
    async transcribe(input: TranscribeInput): Promise<ResEither<AppError, TranscribeResult>> {
        const response = await TranscriptionService.transcribe({
            audioBlob: input.audio,
            prompt: input.prompt,
            apiKey: this.getApiKey()
        });
        
        if (response.isError()) {
            return ResEither.error(response.getError());
        }

        const responseData = response.getData();
        
        // We merge the transcription text into the data object so it's accessible if needed,
        // while prioritizing the structured 'data' field from the API.
        const resultData = {
            _text: responseData.transcription,
            ...responseData.data
        };

        return ResEither.data({
            data: resultData
        });
    }
}
