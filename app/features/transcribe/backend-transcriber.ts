import type { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { TranscriptionService } from "@/domain/transcription/service";
import type { Transcriber, TranscribeInput, TranscribeResult } from "./transcriber";

/**
 * A concrete implementation of Transcriber that uses the backend API.
 */
export class BackendTranscriber implements Transcriber {
    
    /**
     * Transcribes audio using the backend transcription service.
     */
    async transcribe(input: TranscribeInput): Promise<ResEither<AppError, TranscribeResult>> {
        const response = await TranscriptionService.transcribe({
            audioBlob: input.audio,
            prompt: input.prompt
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
